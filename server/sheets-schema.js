export const definitions = {
  students: { title: 'Students', columns: ['id', 'name', 'admissionNo', 'className', 'section', 'guardian', 'phone', 'status', 'loginEmail'], keys: ['id'] },
  teachers: { title: 'Teachers', columns: ['id', 'name', 'employeeId', 'subjects', 'classes', 'email', 'phone', 'status'], keys: ['id'] },
  classes: { title: 'Classes', columns: ['id', 'className', 'section', 'count', 'teacher', 'subjects'], keys: ['id'] },
  attendance: { title: 'Attendance', columns: ['studentId', 'date', 'status'], keys: ['studentId', 'date'] },
  homework: { title: 'Homework', columns: ['id', 'title', 'instructions', 'className', 'subject', 'assignedDate', 'dueDate', 'submitted', 'total'], keys: ['id'] },
  announcements: { title: 'Announcements', columns: ['id', 'title', 'message', 'audience', 'publishedDate', 'archived'], keys: ['id'] },
  users: {
    title: 'Users',
    columns: ['email', 'name', 'role', 'recordId', 'createdAt', 'passwordSalt', 'passwordHash', 'passwordUpdatedAt'],
    keys: ['email'],
  },
}
