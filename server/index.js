import express from 'express'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { google } from 'googleapis'

const definitions = {
  students: { title: 'Students', columns: ['id', 'name', 'admissionNo', 'className', 'section', 'guardian', 'phone', 'status'], keys: ['id'] },
  teachers: { title: 'Teachers', columns: ['id', 'name', 'employeeId', 'subjects', 'classes', 'email', 'phone', 'status'], keys: ['id'] },
  classes: { title: 'Classes', columns: ['id', 'className', 'section', 'count', 'teacher', 'subjects'], keys: ['id'] },
  attendance: { title: 'Attendance', columns: ['studentId', 'date', 'status'], keys: ['studentId', 'date'] },
  homework: { title: 'Homework', columns: ['id', 'title', 'instructions', 'className', 'subject', 'assignedDate', 'dueDate', 'submitted', 'total'], keys: ['id'] },
  announcements: { title: 'Announcements', columns: ['id', 'title', 'message', 'audience', 'publishedDate', 'archived'], keys: ['id'] },
}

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
const quoteSheet = (title) => `'${title.replaceAll("'", "''")}'`
const a1Range = (title, range) => `${quoteSheet(title)}!${range}`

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
      throw new Error(`The "${definition.title}" tab must have this exact header row: ${definition.columns.join(', ')}`)
    }
  }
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

function getResource(req, res, next) {
  const definition = definitions[req.params.resource]
  if (!definition) {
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
app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/:resource', getResource, async (req, res, next) => {
  try {
    res.json(await readRecords(req.params.resource))
  } catch (error) {
    next(error)
  }
})
app.put('/api/:resource', getResource, async (req, res, next) => {
  try {
    const records = Array.isArray(req.body) ? req.body : [req.body]
    for (const record of records) await saveRecord(req.params.resource, record)
    res.json(await readRecords(req.params.resource))
  } catch (error) {
    next(error)
  }
})
app.use((error, _req, res, _next) => {
  console.error('Google Sheets API request failed:', error)
  res.status(500).json({ error: error.message || 'The Google Sheets request failed.' })
})

await initializeSheets()
app.listen(3001, '127.0.0.1', () => {
  console.log('Google Sheets API ready at http://127.0.0.1:3001')
})
