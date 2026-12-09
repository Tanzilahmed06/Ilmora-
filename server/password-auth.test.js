import test from 'node:test'
import assert from 'node:assert/strict'
import { hashPassword, verifyPassword } from './password-auth.js'

test('password hashes verify only the original password', async () => {
  const credentials = await hashPassword('a-long-demo-password')
  assert.notEqual(credentials.passwordHash, 'a-long-demo-password')
  assert.equal(await verifyPassword('a-long-demo-password', credentials.passwordSalt, credentials.passwordHash), true)
  assert.equal(await verifyPassword('another-long-password', credentials.passwordSalt, credentials.passwordHash), false)
})

test('password hash validation rejects malformed values and weak new passwords', async () => {
  assert.equal(await verifyPassword('some-password', '', ''), false)
  await assert.rejects(hashPassword('short'))
})
