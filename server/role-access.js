import { createHash, timingSafeEqual } from 'node:crypto'

export const roles = ['Admin', 'Teacher', 'Student']
export const publicResources = ['students', 'teachers', 'classes', 'attendance', 'homework', 'announcements']

const readableResources = {
  Admin: publicResources,
  Teacher: ['students', 'teachers', 'classes', 'attendance', 'homework', 'announcements'],
  Student: ['students', 'classes', 'attendance', 'homework', 'announcements'],
}

export const dashboardPath = {
  Admin: '/admin/dashboard',
  Teacher: '/teacher/dashboard',
  Student: '/student/dashboard',
}

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

export function normalizeClassRef(className, section = '') {
  return `${className ?? ''}${section ?? ''}`.toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function isTeacherAssignedClass(teacher, classroom) {
  const key = normalizeClassRef(classroom.className, classroom.section)
  const teacherName = String(teacher.name ?? '').trim().toLowerCase()
  const classTeacher = String(classroom.teacher ?? '').trim().toLowerCase()
  const listedClasses = String(teacher.classes ?? '').split(/[,;\n]+/).map((value) => normalizeClassRef(value))
  return Boolean(key && ((teacherName && teacherName === classTeacher) || listedClasses.includes(key)))
}

export function isAccessCodeValid(candidate, configuredCode) {
  if (typeof candidate !== 'string' || typeof configuredCode !== 'string' || !candidate || !configuredCode) return false
  const candidateHash = createHash('sha256').update(candidate).digest()
  const configuredHash = createHash('sha256').update(configuredCode).digest()
  return timingSafeEqual(candidateHash, configuredHash)
}

export function canReadResource(role, resource) {
  return readableResources[role]?.includes(resource) ?? false
}

export function canWriteResource(role, resource) {
  if (role === 'Admin') return publicResources.includes(resource)
  return role === 'Teacher' && ['attendance', 'homework'].includes(resource)
}

function announcementVisibleTo(audience, role, classKeys) {
  const text = String(audience ?? '').toLowerCase()
  const classes = Array.from(classKeys)
  if (/school[\s-]*wide|everyone|^all$/.test(text)) return true
  if (role === 'Teacher' && /\bteachers?\b/.test(text)) return true
  if (role === 'Student' && /\bstudents?\b/.test(text)) return true

  const range = text.match(/grades?\s*(\d+)\s*[-–]\s*(\d+)/)
  if (range) {
    const minGrade = Number(range[1])
    const maxGrade = Number(range[2])
    return classes.some((key) => {
      const grade = Number(key.match(/grade(\d+)/)?.[1])
      return Number.isFinite(grade) && grade >= minGrade && grade <= maxGrade
    })
  }

  const normalizedAudience = normalizeClassRef(text)
  return classes.some((key) => normalizedAudience && (normalizedAudience === key
    || normalizedAudience === key.replace(/grade/, '')
    || key.startsWith(normalizedAudience)))
}

export function filterRecordsForRole(role, resource, records, principal) {
  if (role === 'Admin') return records

  const classKeys = new Set((principal.assignedClasses ?? []).map((item) => normalizeClassRef(item.className, item.section)))
  const studentIds = new Set((principal.students ?? []).map((item) => String(item.id)))

  if (role === 'Teacher') {
    if (resource === 'teachers') return records.filter((item) => item.id === principal.recordId)
    if (resource === 'classes') return records.filter((item) => classKeys.has(normalizeClassRef(item.className, item.section)))
    if (resource === 'students') return records.filter((item) => studentIds.has(String(item.id)))
    if (resource === 'attendance') return records.filter((item) => studentIds.has(String(item.studentId)))
    if (resource === 'homework') return records.filter((item) => classKeys.has(normalizeClassRef(item.className)))
    if (resource === 'announcements') return records.filter((item) => !item.archived && announcementVisibleTo(item.audience, role, classKeys))
    return []
  }

  if (role === 'Student') {
    const student = principal.student
    const ownClassKey = student ? normalizeClassRef(student.className, student.section) : ''
    if (resource === 'students') {
      return student ? records.filter((item) => item.id === student.id).map((item) => ({ ...item, guardian: '', phone: '', loginEmail: '' })) : []
    }
    if (resource === 'classes') return records.filter((item) => normalizeClassRef(item.className, item.section) === ownClassKey)
    if (resource === 'attendance') return records.filter((item) => item.studentId === student?.id)
    if (resource === 'homework') return records.filter((item) => normalizeClassRef(item.className) === ownClassKey)
    if (resource === 'announcements') return records.filter((item) => !item.archived && announcementVisibleTo(item.audience, role, new Set(ownClassKey ? [ownClassKey] : [])))
  }

  return []
}

export function canWriteRecord(role, resource, record, existingRecord, principal) {
  if (role === 'Admin') return true
  if (role !== 'Teacher') return false

  if (resource === 'attendance') {
    return new Set((principal.students ?? []).map((student) => String(student.id))).has(String(record.studentId))
  }
  if (resource === 'homework') {
    const classKeys = new Set((principal.assignedClasses ?? []).map((item) => normalizeClassRef(item.className, item.section)))
    return classKeys.has(normalizeClassRef(record.className))
      && (!existingRecord || classKeys.has(normalizeClassRef(existingRecord.className)))
  }
  return false
}
