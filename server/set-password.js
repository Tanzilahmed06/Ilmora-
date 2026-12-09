import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { google } from 'googleapis'
import { hashPassword } from './password-auth.js'
import { normalizeEmail, roles } from './role-access.js'
import { definitions } from './sheets-schema.js'

const email = normalizeEmail(process.argv[2])
if (!email || email.length > 254) {
  throw new Error('Usage: npm run set-password -- <account-email>')
}

const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID
const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
if (!spreadsheetId || !serviceAccountEmail || !credentialsPath) {
  throw new Error('Set the Google Sheets service-account variables in .env before provisioning a password.')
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

function promptHidden(label) {
  return new Promise((resolvePrompt, rejectPrompt) => {
    const input = process.stdin
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      rejectPrompt(new Error('Run this command in an interactive terminal so password input stays hidden.'))
      return
    }

    let value = ''
    let finished = false
    const finish = (error) => {
      if (finished) return
      finished = true
      input.removeListener('data', onData)
      input.setRawMode(false)
      input.pause()
      process.stdout.write('\n')
      if (error) rejectPrompt(error)
      else resolvePrompt(value)
    }
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') return finish(new Error('Password setup cancelled.'))
        if (character === '\r' || character === '\n') return finish()
        if (character === '\u0008' || character === '\u007f') {
          value = value.slice(0, -1)
          continue
        }
        if (character >= ' ') value += character
      }
    }

    process.stdout.write(label)
    input.setRawMode(true)
    input.resume()
    input.on('data', onData)
  })
}

async function setPassword() {
  const definition = definitions.users
  const result = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: a1Range(definition.title, `A1:${columnName(definition.columns.length - 1)}`),
  })
  const values = result.data.values ?? []
  const headers = values[0] ?? []
  if (headers.join('\u0000') !== definition.columns.join('\u0000')) {
    throw new Error('The Users sheet schema is not initialized. Start the API or run the demo seed command first.')
  }

  const emailIndex = headers.indexOf('email')
  const matchingRows = values.slice(1).map((row, index) => ({ row, rowNumber: index + 2 }))
    .filter(({ row }) => normalizeEmail(row[emailIndex]) === email)
  if (matchingRows.length !== 1) {
    throw new Error('Expected exactly one existing account for that email. Seed or correct the account before setting its password.')
  }

  const row = matchingRows[0].row
  const role = row[headers.indexOf('role')]
  if (!roles.includes(role)) throw new Error('The account does not have a valid assigned school role.')

  const password = await promptHidden('New password (minimum 12 characters): ')
  const confirmation = await promptHidden('Confirm password: ')
  if (password !== confirmation) throw new Error('Passwords do not match.')
  const credentials = await hashPassword(password)
  const updatedRow = definition.columns.map((column, index) => row[index] ?? '')
  updatedRow[headers.indexOf('passwordSalt')] = credentials.passwordSalt
  updatedRow[headers.indexOf('passwordHash')] = credentials.passwordHash
  updatedRow[headers.indexOf('passwordUpdatedAt')] = new Date().toISOString()

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: a1Range(definition.title, `A${matchingRows[0].rowNumber}:${columnName(definition.columns.length - 1)}${matchingRows[0].rowNumber}`),
    valueInputOption: 'RAW',
    requestBody: { values: [updatedRow] },
  })
  console.log(`Password configured for ${email}. Only the salted hash is stored in Google Sheets.`)
}

try {
  await setPassword()
} catch (error) {
  console.error(`Password provisioning failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`)
  process.exitCode = 1
}
