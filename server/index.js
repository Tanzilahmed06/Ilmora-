import express from 'express'
import session from 'express-session'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { google } from 'googleapis'
import { verifyPassword } from './password-auth.js'
import { definitions } from './sheets-schema.js'
import {
  canReadResource,
  canWriteRecord,
  canWriteResource,
  filterRecordsForRole,
  isAccessCodeValid,
  isTeacherAssignedClass,
  normalizeEmail,
  normalizeClassRef,
  roles,
} from './role-access.js'

const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID
const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS

if (!spreadsheetId || !serviceAccountEmail || !credentialsPath) {
  throw new Error('Set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_APPLICATION_CREDENTIALS in .env.')
}

const credentialFile = resolve(credentialsPath)
const credentialJson = JSON.parse(await readFile(credentialFile, 'utf8'))
if (credentialJson.client_email !== serviceAccountEmail) {
  throw new Error('The service-account email in .env does not match the downloaded credentials file.')
}

const auth = new google.auth.JWT({
  email: credentialJson.client_email,
  key: credentialJson.private_key,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
})
const sheets = google.sheets({ version: 'v4', auth })
const oauthClientId = process.env.GOOGLE_OAUTH_CLIENT_ID
const oauthClientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET
const oauthRedirectUri = process.env.GOOGLE_AUTH_REDIRECT_URI
const sessionSecret = process.env.ILMORA_SESSION_SECRET

if (!sessionSecret) throw new Error('Set ILMORA_SESSION_SECRET in .env.')

const isOAuthConfigured = Boolean(oauthClientId && oauthClientSecret && oauthRedirectUri)
const createOAuthClient = () => new google.auth.OAuth2(oauthClientId, oauthClientSecret, oauthRedirectUri)
const quoteSheet = (title) => `'${title.replaceAll("'", "''")}'`
const a1Range = (title, range) => `${quoteSheet(title)}!${range}`

async function orderApplicationSheets() {
  const metadata = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties(sheetId,title,index)',
  })
  const sheetsByTitle = new Map((metadata.data.sheets ?? []).map((item) => [item.properties?.title, item.properties]))
  const orderedDefinitions = Object.values(definitions)
  const requests = orderedDefinitions.flatMap((definition, index) => {
    const sheet = sheetsByTitle.get(definition.title)
    if (!sheet || sheet.index === index) return []
    return [{
      updateSheetProperties: {
        properties: { sheetId: sheet.sheetId, index },
        fields: 'index',
      },
    }]
  })
  if (requests.length) {
    await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } })
  }
}

async function initializeSheets() {
  const metadata = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties(sheetId,title)',
  })
  const existingTitles = new Set((metadata.data.sheets ?? []).map((sheet) => sheet.properties?.title))

  for (const definition of Object.values(definitions)) {
    if (!existingTitles.has(definition.title)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests: [{ addSheet: { properties: { title: definition.title } } }] },
      })
    }

    const headerResult = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: a1Range(definition.title, '1:1'),
    })
    const headers = headerResult.data.values?.[0] ?? []
    if (headers.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: a1Range(definition.title, 'A1'),
        valueInputOption: 'RAW',
        requestBody: { values: [definition.columns] },
      })
    } else if (headers.join('\u0000') !== definition.columns.join('\u0000')) {
      const isAppendOnlyMigration = headers.length < definition.columns.length
        && headers.every((header, index) => header === definition.columns[index])
      if (!isAppendOnlyMigration) {
        throw new Error(`The "${definition.title}" tab must have this exact header row: ${definition.columns.join(', ')}`)
      }
      const lastColumn = String.fromCharCode(64 + definition.columns.length)
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: a1Range(definition.title, `A1:${lastColumn}1`),
        valueInputOption: 'RAW',
        requestBody: { values: [definition.columns] },
      })
    }
  }
  await orderApplicationSheets()
}

function decodeValue(column, value) {
  if (column === 'subjects') {
    if (typeof value !== 'string') return []
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return value ? value.split(',').map((subject) => subject.trim()).filter(Boolean) : []
    }
  }
  if (['count', 'submitted', 'total'].includes(column)) return Number(value) || 0
  if (column === 'archived') return value === true || String(value).toLowerCase() === 'true'
  return value ?? ''
}

function encodeValue(column, value) {
  if (column === 'subjects' && Array.isArray(value)) return JSON.stringify(value)
  return value ?? ''
}

async function readRecordEntries(resource) {
  const definition = definitions[resource]
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: a1Range(definition.title, `A2:${String.fromCharCode(64 + definition.columns.length)}`),
  })
  return (result.data.values ?? []).map((row, index) => ({
    rowNumber: index + 2,
    record: Object.fromEntries(definition.columns.map((column, columnIndex) => [column, decodeValue(column, row[columnIndex])])),
  })).filter(({ record }) => Object.values(record).some((value) => value !== ''))
}

async function readRecords(resource) {
  return (await readRecordEntries(resource)).map(({ record }) => record)
}

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const activeRecord = (record) => String(record.status).toLowerCase() === 'active'

async function findUniqueLinkedRecord(resource, field, email) {
  const matches = (await readRecords(resource)).filter((record) => normalizeEmail(record[field]) === email)
  return matches.length === 1 && activeRecord(matches[0]) ? matches[0] : null
}

async function findRoleAssignment(email) {
  const matches = (await readRecords('users')).filter((record) => normalizeEmail(record.email) === email)
  if (matches.length > 1) throw new Error('Duplicate role assignments exist for this Google email.')
  return matches[0] ?? null
}

const principalCache = new Map()
const principalCacheMs = 10 * 1000

async function resolvePrincipal(sessionUser, savedAssignment) {
  const email = normalizeEmail(sessionUser.email)
  const now = Date.now()
  for (const [cachedEmail, cachedPrincipal] of principalCache) {
    if (cachedPrincipal.expiresAt <= now) principalCache.delete(cachedEmail)
  }
  if (!savedAssignment) {
    const cached = principalCache.get(email)
    if (cached && cached.expiresAt > now) {
      return {
        ...cached.principal,
        ...sessionUser,
        email,
        name: cached.principal.name,
        role: cached.principal.role,
        recordId: cached.principal.recordId,
      }
    }
    principalCache.delete(email)
  }
  const assignment = savedAssignment ?? await findRoleAssignment(email)
  if (!assignment) return { ...sessionUser, email, role: null, recordId: null }
  if (!roles.includes(assignment.role)) throw new HttpError(403, 'The saved role assignment is invalid. Contact a school administrator.')

  const principal = {
    ...sessionUser,
    email,
    name: assignment.name || sessionUser.name,
    role: assignment.role,
    recordId: assignment.recordId,
    assignedClasses: [],
    students: [],
  }

  if (assignment.role === 'Teacher') {
    const teacher = (await readRecords('teachers')).find((record) => record.id === assignment.recordId
      && normalizeEmail(record.email) === email && activeRecord(record))
    if (!teacher) throw new HttpError(403, 'The linked teacher record is no longer active. Contact a school administrator.')
    principal.teacher = teacher
    principal.assignedClasses = (await readRecords('classes')).filter((classroom) => isTeacherAssignedClass(teacher, classroom))
    const classKeys = new Set(principal.assignedClasses.map((classroom) => normalizeClassRef(classroom.className, classroom.section)))
    principal.students = (await readRecords('students')).filter((student) => activeRecord(student)
      && classKeys.has(normalizeClassRef(student.className, student.section)))
  } else if (assignment.role === 'Student') {
    const student = (await readRecords('students')).find((record) => record.id === assignment.recordId
      && normalizeEmail(record.loginEmail) === email && activeRecord(record))
    if (!student) throw new HttpError(403, 'The linked student record is no longer active. Contact a school administrator.')
    principal.student = student
    principal.assignedClasses = (await readRecords('classes')).filter((classroom) => normalizeClassRef(classroom.className, classroom.section)
      === normalizeClassRef(student.className, student.section))
  }

  principalCache.set(email, { principal, expiresAt: Date.now() + principalCacheMs })
  return principal
}

const failedCodeAttempts = new Map()
const failedPasswordAttempts = new Map()
const roleSetupInProgress = new Set()
const codeAttemptWindowMs = 15 * 60 * 1000
const maxCodeAttempts = 5
const dummyPasswordSalt = '00000000000000000000000000000000'
const dummyPasswordHash = '0'.repeat(128)

function verifySetupCode(req, role, candidate, configuredCode) {
  const now = Date.now()
  for (const [key, state] of failedCodeAttempts) {
    if (state.expiresAt <= now) failedCodeAttempts.delete(key)
  }
  const key = `${req.ip}:${normalizeEmail(req.session.user.email)}:${role}`
  const state = failedCodeAttempts.get(key)
  if (state && state.count >= maxCodeAttempts) return 'limited'
  if (isAccessCodeValid(candidate, configuredCode)) {
    failedCodeAttempts.delete(key)
    return 'valid'
  }
  failedCodeAttempts.set(key, {
    count: (state?.count ?? 0) + 1,
    expiresAt: state?.expiresAt ?? now + codeAttemptWindowMs,
  })
  return 'invalid'
}

function getResource(req, res, next) {
  const definition = definitions[req.params.resource]
  if (!definition || req.params.resource === 'users') {
    res.status(404).json({ error: 'Unknown data collection.' })
    return
  }
  req.definition = definition
  next()
}

function rowFor(definition, record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error('Each saved record must be an object.')
  }
  for (const key of definition.keys) {
    if (record[key] === undefined || record[key] === null || String(record[key]).trim() === '') {
      throw new Error(`Record is missing its ${key} value.`)
    }
  }
  return definition.columns.map((column) => encodeValue(column, record[column]))
}

async function saveRecord(resource, record) {
  const definition = definitions[resource]
  const row = rowFor(definition, record)
  const entries = await readRecordEntries(resource)
  const existing = entries.find(({ record: current }) => definition.keys.every((key) => String(current[key]) === String(record[key])))

  if (resource === 'students' && normalizeEmail(record.loginEmail)) {
    const duplicateEmail = entries.some(({ record: current }) => current.id !== record.id
      && normalizeEmail(current.loginEmail) === normalizeEmail(record.loginEmail))
    if (duplicateEmail) throw new Error('That Google email is already linked to another student.')
  }

  if (!existing) {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: a1Range(definition.title, 'A1'),
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [row] },
    })
  } else {
    const rowNumber = existing.rowNumber
    const lastColumn = String.fromCharCode(64 + definition.columns.length)
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: a1Range(definition.title, `A${rowNumber}:${lastColumn}${rowNumber}`),
      valueInputOption: 'RAW',
      requestBody: { values: [row] },
    })
  }
}

const app = express()
app.use(express.json({ limit: '1mb' }))
app.use(session({
  name: 'ilmora.sid',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 8 * 60 * 60 * 1000,
  },
}))

function regenerateSession(req, user) {
  return new Promise((resolveSession, rejectSession) => {
    req.session.regenerate((error) => {
      if (error) return rejectSession(error)
      req.session.user = user
      req.session.save((saveError) => saveError ? rejectSession(saveError) : resolveSession())
    })
  })
}

function isPasswordAttemptLimited(key) {
  const now = Date.now()
  for (const [attemptKey, state] of failedPasswordAttempts) {
    if (state.expiresAt <= now) failedPasswordAttempts.delete(attemptKey)
  }
  const state = failedPasswordAttempts.get(key)
  return Boolean(state && state.count >= maxCodeAttempts)
}

function recordFailedPasswordAttempt(key) {
  const now = Date.now()
  const state = failedPasswordAttempts.get(key)
  failedPasswordAttempts.set(key, {
    count: (state?.count ?? 0) + 1,
    expiresAt: state?.expiresAt ?? now + codeAttemptWindowMs,
  })
}

app.get('/auth/google', (req, res, next) => {
  if (!isOAuthConfigured) return res.redirect('/login?authError=configuration')
  const state = randomBytes(32).toString('hex')
  req.session.oauthState = state
  req.session.save((error) => {
    if (error) return next(error)
    const oauthClient = createOAuthClient()
    res.redirect(oauthClient.generateAuthUrl({
      access_type: 'online',
      prompt: 'select_account',
      scope: ['openid', 'email', 'profile'],
      state,
    }))
  })
})

app.get('/auth/google/callback', async (req, res) => {
  if (!isOAuthConfigured) return res.redirect('/login?authError=configuration')
  if (req.query.error) return res.redirect('/login?authError=cancelled')

  const state = typeof req.query.state === 'string' ? req.query.state : ''
  const code = typeof req.query.code === 'string' ? req.query.code : ''
  if (!state || state !== req.session.oauthState) return res.redirect('/login?authError=invalid_state')
  delete req.session.oauthState
  if (!code) return res.redirect('/login?authError=failed')

  try {
    const oauthClient = createOAuthClient()
    const { tokens } = await oauthClient.getToken(code)
    if (!tokens.id_token) throw new Error('Google did not return an ID token.')
    const ticket = await oauthClient.verifyIdToken({ idToken: tokens.id_token, audience: oauthClientId })
    const identity = ticket.getPayload()
    const email = identity?.email?.toLowerCase()
    if (identity?.email_verified !== true || !email) {
      return res.redirect('/login?authError=not_authorized')
    }

    await regenerateSession(req, {
      email,
      name: identity.name || email,
      picture: identity.picture || '',
    })
    return res.redirect('/dashboard')
  } catch (error) {
    console.error('Google sign-in callback failed:', error instanceof Error ? error.message : 'Unexpected OAuth error.')
    return res.redirect('/login?authError=failed')
  }
})

app.post('/auth/password/login', async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  const email = normalizeEmail(req.body?.email)
  const password = req.body?.password
  if (!email || email.length > 254 || typeof password !== 'string' || password.length === 0 || Buffer.byteLength(password, 'utf8') > 1024) {
    return res.status(400).json({ error: 'Enter a valid email address and password.' })
  }

  const attemptKey = `${req.ip}:${email}`
  if (isPasswordAttemptLimited(attemptKey)) {
    return res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' })
  }

  try {
    const assignment = await findRoleAssignment(email)
    const passwordMatches = await verifyPassword(
      password,
      assignment?.passwordSalt || dummyPasswordSalt,
      assignment?.passwordHash || dummyPasswordHash,
    )
    if (!assignment || !passwordMatches) {
      recordFailedPasswordAttempt(attemptKey)
      return res.status(401).json({ error: 'Invalid email or password.' })
    }
    if (!roles.includes(assignment.role)) {
      return res.status(403).json({ error: 'This account does not have a valid school role.' })
    }

    const identity = { email, name: assignment.name || email, picture: '' }
    const principal = await resolvePrincipal(identity, assignment)
    await regenerateSession(req, identity)
    res.json({
      authenticated: true,
      user: {
        email: principal.email,
        name: principal.name,
        picture: principal.picture,
        role: principal.role,
        recordId: principal.recordId,
      },
    })
  } catch (error) {
    next(error)
  }
})

app.get('/auth/session', async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (!req.session.user) return res.status(401).json({ authenticated: false })
  try {
    const principal = await resolvePrincipal(req.session.user)
    const { email, name, picture, role, recordId } = principal
    res.json({ authenticated: true, user: { email, name, picture, role, recordId } })
  } catch (error) {
    next(error)
  }
})

function requireAuthenticatedUser(req, res, next) {
  res.set('Cache-Control', 'no-store')
  if (!req.session.user) return res.status(401).json({ error: 'Authentication required.' })
  next()
}

app.get('/auth/setup-options', requireAuthenticatedUser, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.session.user.email)
    if (await findRoleAssignment(email)) return res.status(409).json({ error: 'A role is already assigned to this account.' })
    const [student, teacher] = await Promise.all([
      findUniqueLinkedRecord('students', 'loginEmail', email),
      findUniqueLinkedRecord('teachers', 'email', email),
    ])
    res.set('Cache-Control', 'no-store')
    res.json({ studentAvailable: Boolean(student), teacherAvailable: Boolean(teacher) })
  } catch (error) {
    next(error)
  }
})

app.post('/auth/setup-role', requireAuthenticatedUser, async (req, res, next) => {
  const email = normalizeEmail(req.session.user.email)
  const role = req.body?.role
  if (!roles.includes(role)) return res.status(400).json({ error: 'Choose a valid school role.' })
  if (roleSetupInProgress.has(email)) return res.status(409).json({ error: 'Role setup is already in progress.' })

  roleSetupInProgress.add(email)
  try {
    if (await findRoleAssignment(email)) return res.status(409).json({ error: 'A role is already assigned to this account.' })

    let recordId = ''
    if (role === 'Admin' || role === 'Teacher') {
      const configuredCode = role === 'Admin' ? process.env.ILMORA_ADMIN_ACCESS_CODE : process.env.ILMORA_TEACHER_ACCESS_CODE
      if (!configuredCode) return res.status(503).json({ error: `${role} setup is not configured on the server.` })
      const result = verifySetupCode(req, role, req.body?.accessCode, configuredCode)
      if (result === 'limited') return res.status(429).json({ error: 'Too many incorrect access-code attempts. Try again later.' })
      if (result !== 'valid') return res.status(403).json({ error: 'The access code is incorrect.' })
    }

    if (role === 'Teacher') {
      const teacher = await findUniqueLinkedRecord('teachers', 'email', email)
      if (!teacher) return res.status(403).json({ error: 'No active teacher record is linked to this Google email. Ask an administrator to add the matching email first.' })
      recordId = teacher.id
    }
    if (role === 'Student') {
      const student = await findUniqueLinkedRecord('students', 'loginEmail', email)
      if (!student) return res.status(403).json({ error: 'No active student record is linked to this Google email. Ask an administrator to link it.' })
      recordId = student.id
    }

    await saveRecord('users', {
      email,
      name: req.session.user.name || email,
      role,
      recordId,
      createdAt: new Date().toISOString(),
    })
    principalCache.delete(email)
    const principal = await resolvePrincipal(req.session.user)
    res.status(201).json({
      user: {
        email: principal.email,
        name: principal.name,
        picture: principal.picture,
        role: principal.role,
        recordId: principal.recordId,
      },
    })
  } catch (error) {
    next(error)
  } finally {
    roleSetupInProgress.delete(email)
  }
})

app.post('/auth/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error)
    res.clearCookie('ilmora.sid', { httpOnly: true, sameSite: 'lax', secure: false })
    res.status(204).end()
  })
})

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api', requireAuthenticatedUser, async (req, res, next) => {
  try {
    req.principal = await resolvePrincipal(req.session.user)
    if (!req.principal.role) return res.status(403).json({ error: 'Complete role setup before accessing school data.' })
    next()
  } catch (error) {
    next(error)
  }
})
app.get('/api/:resource', getResource, async (req, res, next) => {
  try {
    if (!canReadResource(req.principal.role, req.params.resource)) return res.status(403).json({ error: 'You are not allowed to view this data.' })
    const records = await readRecords(req.params.resource)
    res.json(filterRecordsForRole(req.principal.role, req.params.resource, records, req.principal))
  } catch (error) {
    next(error)
  }
})
app.put('/api/:resource', getResource, async (req, res, next) => {
  try {
    if (!canWriteResource(req.principal.role, req.params.resource)) return res.status(403).json({ error: 'You are not allowed to change this data.' })
    const records = Array.isArray(req.body) ? req.body : [req.body]
    const definition = req.definition
    const entries = await readRecordEntries(req.params.resource)
    const preparedRecords = []
    for (const record of records) {
      rowFor(definition, record)
      const existing = entries.find(({ record: current }) => definition.keys.every((key) => String(current[key]) === String(record[key])))?.record
      if (!canWriteRecord(req.principal.role, req.params.resource, record, existing, req.principal)) {
        return res.status(403).json({ error: 'You are not allowed to change records outside your assigned classes.' })
      }
      preparedRecords.push(req.principal.role === 'Teacher' && req.params.resource === 'homework'
        ? { ...record, submitted: existing?.submitted ?? 0, total: existing?.total ?? 0 }
        : record)
    }
    for (const record of preparedRecords) await saveRecord(req.params.resource, record)
    if (req.principal.role === 'Admin' && ['students', 'teachers', 'classes'].includes(req.params.resource)) {
      principalCache.clear()
    }
    const savedRecords = await readRecords(req.params.resource)
    res.json(filterRecordsForRole(req.principal.role, req.params.resource, savedRecords, req.principal))
  } catch (error) {
    next(error)
  }
})
app.use((error, _req, res, _next) => {
  console.error('Google Sheets API request failed:', error)
  res.status(error.status || 500).json({ error: error.message || 'The Google Sheets request failed.' })
})

await initializeSheets()
app.listen(3001, '127.0.0.1', () => {
  console.log('Google Sheets API ready at http://127.0.0.1:3001')
})
