const classes = [
  { className: 'Grade 1', section: 'A', teacher: 'Md Sadique' },
  { className: 'Grade 2', section: 'A', teacher: 'Ayesha Khan' },
]

const studentNames = [
  'Aarav Sharma',
  'Aditi Verma',
  'Arjun Mehta',
  'Anaya Gupta',
  'Rohan Singh',
  'Isha Patel',
  'Kabir Khan',
  'Meera Joshi',
  'Vivaan Das',
  'Sara Ali',
  'Dev Malhotra',
  'Diya Kapoor',
  'Aditya Rao',
  'Zoya Ahmed',
  'Karan Yadav',
  'Nisha Roy',
  'Reyansh Bose',
  'Pooja Nair',
  'Ishaan Sinha',
  'Tara Mishra',
]

export const demoStudents = studentNames.map((name, index) => {
  const number = index + 1
  const classIndex = Math.floor(index / 10)
  const schoolClass = classes[classIndex]
  return {
    id: `demo-student-${number}`,
    name,
    admissionNo: `DEMO-S${String(number).padStart(3, '0')}`,
    className: schoolClass.className,
    section: schoolClass.section,
    guardian: `Demo Guardian ${String(number).padStart(2, '0')}`,
    phone: '',
    status: 'Active',
    loginEmail: `student${String(number).padStart(2, '0')}@ilmora.test`,
  }
})

export const demoTeachers = classes.map((schoolClass, index) => {
  const number = index + 1
  return {
    id: `demo-teacher-${number}`,
    name: schoolClass.teacher,
    employeeId: `DEMO-T${String(number).padStart(3, '0')}`,
    subjects: 'Mathematics, English',
    classes: `${schoolClass.className}${schoolClass.section}`,
    email: `teacher${String(number).padStart(2, '0')}@ilmora.test`,
    phone: '',
    status: 'Active',
  }
})

export const demoClasses = classes.map((schoolClass, index) => ({
  id: `demo-class-${index + 1}`,
  className: schoolClass.className,
  section: schoolClass.section,
  count: 10,
  teacher: schoolClass.teacher,
  subjects: 'Mathematics, English',
}))

export const demoUsers = [
  {
    email: 'admin.demo@ilmora.test',
    name: 'Demo Admin',
    role: 'Admin',
    recordId: 'demo-admin',
  },
  ...demoTeachers.map((teacher) => ({
    email: teacher.email,
    name: teacher.name,
    role: 'Teacher',
    recordId: teacher.id,
  })),
  ...demoStudents.map((student) => ({
    email: student.loginEmail,
    name: student.name,
    role: 'Student',
    recordId: student.id,
  })),
]
