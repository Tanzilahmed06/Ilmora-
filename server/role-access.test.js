import assert from 'node:assert/strict'
import test from 'node:test'
import {
  canReadResource,
  canWriteRecord,
  canWriteResource,
  filterRecordsForRole,
  isAccessCodeValid,
  isTeacherAssignedClass,
  normalizeClassRef,
} from './role-access.js'

test('access codes are compared without accepting missing configuration', () => {
  assert.equal(isAccessCodeValid('invite-code', 'invite-code'), true)
  assert.equal(isAccessCodeValid('wrong-code', 'invite-code'), false)
  assert.equal(isAccessCodeValid('invite-code', ''), false)
})

test('roles cannot read or write resources outside their policy', () => {
  assert.equal(canReadResource('Student', 'students'), true)
  assert.equal(canReadResource('Student', 'teachers'), false)
  assert.equal(canReadResource('Admin', 'users'), false)
  assert.equal(canWriteResource('Teacher', 'attendance'), true)
  assert.equal(canWriteResource('Teacher', 'students'), false)
  assert.equal(canWriteResource('Student', 'attendance'), false)
})

test('teacher data is limited to assigned class and student ids', () => {
  const teacher = { id: 't-1', name: 'Riya Shah', classes: 'Grade 2A' }
  const assignedClass = { id: 'c-2a', className: 'Grade 2', section: 'A', teacher: 'Other Name' }
  const otherClass = { id: 'c-2b', className: 'Grade 2', section: 'B', teacher: 'Other Name' }
  const principal = {
    recordId: teacher.id,
    teacher,
    assignedClasses: [assignedClass],
    students: [{ id: 's-1' }],
  }

  assert.equal(isTeacherAssignedClass(teacher, assignedClass), true)
  assert.equal(isTeacherAssignedClass(teacher, otherClass), false)
  assert.deepEqual(filterRecordsForRole('Teacher', 'students', [
    { id: 's-1', className: 'Grade 2', section: 'A' },
    { id: 's-2', className: 'Grade 2', section: 'B' },
  ], principal).map((item) => item.id), ['s-1'])
  assert.deepEqual(filterRecordsForRole('Teacher', 'attendance', [
    { studentId: 's-1' }, { studentId: 's-2' },
  ], principal), [{ studentId: 's-1' }])
  assert.deepEqual(filterRecordsForRole('Teacher', 'announcements', [
    { id: 'a1', audience: 'Grade 2', archived: false },
    { id: 'a2', audience: 'Grade 5', archived: false },
    { id: 'a3', audience: 'School-wide', archived: true },
  ], principal).map((item) => item.id), ['a1'])
})

test('students can only read their linked records and cannot write attendance', () => {
  const principal = { recordId: 's-1', student: { id: 's-1', className: 'Grade 1', section: 'A' } }
  const visible = filterRecordsForRole('Student', 'students', [
    { id: 's-1', guardian: 'Parent', phone: '123' },
    { id: 's-2', guardian: 'Other Parent', phone: '456' },
  ], principal)

  assert.deepEqual(visible, [{ id: 's-1', guardian: '', phone: '', loginEmail: '' }])
  assert.equal(canWriteRecord('Student', 'attendance', { studentId: 's-1' }, null, principal), false)
})

test('teacher cannot write attendance for an unassigned student or reassign another class homework', () => {
  const principal = {
    assignedClasses: [{ className: 'Grade 3', section: 'A' }],
    students: [{ id: 's-3a' }],
  }

  assert.equal(canWriteRecord('Teacher', 'attendance', { studentId: 's-3a' }, null, principal), true)
  assert.equal(canWriteRecord('Teacher', 'attendance', { studentId: 's-3b' }, null, principal), false)
  assert.equal(canWriteRecord('Teacher', 'homework', { className: 'Grade 3A' }, { className: 'Grade 4B' }, principal), false)
  assert.equal(normalizeClassRef('Grade 3', 'A'), normalizeClassRef('Grade 3A'))
})
