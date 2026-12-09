import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const saltLength = 16
const keyLength = 64
const scryptOptions = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }

export async function hashPassword(password) {
  if (typeof password !== 'string' || Array.from(password).length < 12 || Buffer.byteLength(password, 'utf8') > 1024) {
    throw new Error('Passwords must be at least 12 characters and no more than 1024 bytes.')
  }
  const salt = randomBytes(saltLength)
  const key = await scrypt(password, salt, keyLength, scryptOptions)
  return { passwordSalt: salt.toString('hex'), passwordHash: key.toString('hex') }
}

export async function verifyPassword(password, saltHex, hashHex) {
  if (typeof password !== 'string' || typeof saltHex !== 'string' || typeof hashHex !== 'string'
    || !/^[\da-f]{32}$/i.test(saltHex) || !/^[\da-f]{128}$/i.test(hashHex)) return false

  const expected = Buffer.from(hashHex, 'hex')
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length, scryptOptions)
  return timingSafeEqual(actual, expected)
}
