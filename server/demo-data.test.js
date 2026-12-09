import test from 'node:test'
import assert from 'node:assert/strict'
import { demoClasses, demoStudents, demoTeachers, demoUsers } from './demo-data.js'

test('demo records provide two linked teachers, twenty assigned students, and one admin', () => {
  assert.equal(demoStudents.length, 20)
  assert.equal(demoTeachers.length, 2)
  assert.equal(demoClasses.length, 2)
  assert.equal(demoUsers.length, 23)
  assert.equal(new Set(demoUsers.map((user) => user.email)).size, 23)
  assert.ok(demoUsers.every((user) => user.email.endsWith('@ilmora.test')))

  for (let classIndex = 0; classIndex < demoClasses.length; classIndex += 1) {
    const schoolClass = demoClasses[classIndex]
    const teacher = demoTeachers[classIndex]
    const students = demoStudents.slice(classIndex * 10, classIndex * 10 + 10)
    assert.equal(teacher.name, schoolClass.teacher)
    assert.ok(teacher.classes.includes(schoolClass.className))
    assert.ok(students.every((student) => (
      student.className === schoolClass.className && student.section === schoolClass.section
    )))
  }
})
