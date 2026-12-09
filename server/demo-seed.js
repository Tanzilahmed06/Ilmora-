import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { google } from 'googleapis'
import { demoClasses, demoStudents, demoTeachers, demoUsers } from './demo-data.js'
import { definitions } from './sheets-schema.js'

const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID
const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
if (!spreadsheetId || !serviceAccountEmail || !credentialsPath) {
  throw new Error('Set the Google Sheets service-account variables in .env before seeding demo data.')
}

const credentialJson = JSON.parse(await readFile(resolve(credentialsPath), 'utf8'))
if (credentialJson.client_email !== serviceAccountEmail) {
  throw new Error('The configured service-account email does not match the credentials file.')
}
const auth = new google.auth.JWT({
  email: credentialJson.client_email,
  key: credentialJson.private_key,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
})
const sheets = google.sheets({ version: 'v4', auth })
const quoteSheet = (title) => `'${title.replaceAll("'", "''")}'`
const a1Range = (title, range) => `${quoteSheet(title)}!${range}`

function columnName(index) {
  let name = ''
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
    name = String.fromCharCode(65 + (value - 1) % 26) + name
  }
  return name
}

async function ensureSchema() {
  const resources = ['students', 'teachers', 'classes', 'users']
  const metadata = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties(sheetId,title)',
  })
  const existingTitles = new Set((metadata.data.sheets ?? []).map((sheet) => sheet.properties?.title))

  for (const resource of resources) {
    const definition = definitions[resource]
    if (!existingTitles.has(definition.title)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: { requests: [{ addSheet: { properties: { title: definition.title } } }] },
      })
      existingTitles.add(definition.title)
    }

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: a1Range(definition.title, '1:1'),
    })
    const headers = result.data.values?.[0] ?? []
    if (!headers.length) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: a1Range(definition.title, 'A1'),
        valueInputOption: 'RAW',
        requestBody: { values: [definition.columns] },
      })
      continue
    }
    if (headers.join('\u0000') === definition.columns.join('\u0000')) continue
    const canAppendHeaders = headers.length < definition.columns.length
      && headers.every((header, index) => header === definition.columns[index])
    if (!canAppendHeaders) {
      throw new Error(`The "${definition.title}" tab has unexpected headers; no demo rows were written.`)
    }
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: a1Range(definition.title, `A1:${columnName(definition.columns.length - 1)}1`),
      valueInputOption: 'RAW',
      requestBody: { values: [definition.columns] },
    })
  }
}

async function readRows(resource) {
  const definition = definitions[resource]
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: a1Range(definition.title, `A2:${columnName(definition.columns.length - 1)}`),
  })
  return (result.data.values ?? []).map((row) => Object.fromEntries(
    definition.columns.map((column, index) => [column, row[index] ?? '']),
  ))
}

function assertIdentityMatches(resource, existing, expected) {
  const fields = {
    students: ['id', 'name', 'admissionNo', 'className', 'section', 'status', 'loginEmail'],
    teachers: ['id', 'name', 'employeeId', 'classes', 'email', 'status'],
    classes: ['id', 'className', 'section', 'teacher'],
    users: ['email', 'name', 'role', 'recordId'],
  }[resource]
  if (!fields.every((field) => String(existing[field]) === String(expected[field]))) {
    throw new Error(`A demo ${resource} identity conflicts with an existing row; no conflicting row was changed.`)
  }
}

async function findMissingRows(resource, expectedRows, key, emailField) {
  const existingRows = await readRows(resource)
  const missingRows = []

  for (const expected of expectedRows) {
    const sameKey = existingRows.filter((row) => String(row[key]).toLowerCase() === String(expected[key]).toLowerCase())
    const sameEmail = emailField
      ? existingRows.filter((row) => String(row[emailField]).trim().toLowerCase() === String(expected[emailField]).trim().toLowerCase())
      : []
    const matches = new Set([...sameKey, ...sameEmail])
    if (matches.size > 1) throw new Error(`Duplicate identity rows exist in the "${definitions[resource].title}" tab.`)
    const existing = Array.from(matches)[0]
    if (existing) {
      assertIdentityMatches(resource, existing, expected)
      continue
    }
    missingRows.push(expected)
  }

  return { resource, rows: missingRows }
}

async function seedDemoAccounts() {
  await ensureSchema()
  const plans = await Promise.all([
    findMissingRows('classes', demoClasses, 'id'),
    findMissingRows('teachers', demoTeachers, 'id', 'email'),
    findMissingRows('students', demoStudents, 'id', 'loginEmail'),
    findMissingRows('users', demoUsers.map((user) => ({ ...user, createdAt: new Date().toISOString() })), 'email', 'email'),
  ])
  for (const plan of plans) {
    if (!plan.rows.length) continue
    const definition = definitions[plan.resource]
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: a1Range(definition.title, 'A1'),
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: plan.rows.map((record) => definition.columns.map((column) => record[column] ?? '')),
      },
    })
  }
  const results = plans.map((plan) => plan.rows.length)
  console.log(`Demo rows added (classes, teachers, students, accounts): ${results.join(', ')}`)
  console.log('Demo logins: admin.demo@ilmora.test, teacher01-02@ilmora.test, student01-20@ilmora.test')
  console.log('No passwords were created or stored. Set each password locally with: npm run set-password -- <email>')
}

try {
  await seedDemoAccounts()
} catch (error) {
  console.error(`Demo account seeding failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
  process.exitCode = 1
}
