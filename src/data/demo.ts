import type { Announcement, ClassRoom, Homework, Student, Teacher } from '../types'

export const demoStudents: Student[] = [
  { id: 's1', name: 'Aarav Sharma', admissionNo: 'SS-2024-0182', className: 'Grade 1', section: 'A', guardian: 'Priya Sharma', phone: '+91 00000 00000', status: 'Active' },
  { id: 's2', name: 'Anaya Patel', admissionNo: 'SS-2023-0094', className: 'Grade 2', section: 'A', guardian: 'Rohan Patel', phone: '+91 00000 00000', status: 'Active' },
  { id: 's3', name: 'Vihaan Mehta', admissionNo: 'SS-2022-0061', className: 'Grade 3', section: 'B', guardian: 'Neha Mehta', phone: '+91 00000 00000', status: 'Active' },
  { id: 's4', name: 'Sara Khan', admissionNo: 'SS-2021-0042', className: 'Grade 4', section: 'A', guardian: 'Imran Khan', phone: '+91 00000 00000', status: 'Active' },
  { id: 's5', name: 'Ishaan Rao', admissionNo: 'SS-2020-0028', className: 'Grade 5', section: 'B', guardian: 'Kavya Rao', phone: '+91 00000 00000', status: 'Active' },
  { id: 's6', name: 'Mira Iyer', admissionNo: 'SS-2023-0103', className: 'Grade 2', section: 'B', guardian: 'Arjun Iyer', phone: '+91 00000 00000', status: 'Inactive' },
  { id: 's7', name: 'Kabir Das', admissionNo: 'SS-2024-0198', className: 'Grade 1', section: 'B', guardian: 'Ritu Das', phone: '+91 00000 00000', status: 'Active' },
  { id: 's8', name: 'Aadhya Nair', admissionNo: 'SS-2022-0074', className: 'Grade 3', section: 'A', guardian: 'Dev Nair', phone: '+91 00000 00000', status: 'Active' },
]

export const demoTeachers: Teacher[] = [
  { id: 't1', name: 'Anjali Desai', employeeId: 'EMP-1042', subjects: 'Mathematics, Science', classes: 'Grade 3A, 4A', email: 'anjali.desai@schoolsphere.demo', phone: '+91 00000 00000', status: 'Active' },
  { id: 't2', name: 'Rahul Menon', employeeId: 'EMP-1086', subjects: 'English, Social Studies', classes: 'Grade 5A, 5B', email: 'rahul.menon@schoolsphere.demo', phone: '+91 00000 00000', status: 'Active' },
  { id: 't3', name: 'Pooja Kulkarni', employeeId: 'EMP-1103', subjects: 'Hindi, Art', classes: 'Grade 1A, 2A', email: 'pooja.k@schoolsphere.demo', phone: '+91 00000 00000', status: 'Active' },
  { id: 't4', name: 'Arvind Rao', employeeId: 'EMP-1127', subjects: 'Physical Education', classes: 'Grade 1–5', email: 'arvind.rao@schoolsphere.demo', phone: '+91 00000 00000', status: 'Inactive' },
]

export const demoClasses: ClassRoom[] = [
  { id: 'c1', className: 'Grade 1', section: 'A', count: 28, teacher: 'Pooja Kulkarni', subjects: ['English', 'Mathematics', 'EVS', 'Hindi'] },
  { id: 'c2', className: 'Grade 1', section: 'B', count: 26, teacher: 'Kiran Joshi', subjects: ['English', 'Mathematics', 'EVS', 'Hindi'] },
  { id: 'c3', className: 'Grade 2', section: 'A', count: 30, teacher: 'Pooja Kulkarni', subjects: ['English', 'Mathematics', 'Science', 'Hindi'] },
  { id: 'c4', className: 'Grade 2', section: 'B', count: 27, teacher: 'Sneha Shah', subjects: ['English', 'Mathematics', 'Science', 'Hindi'] },
  { id: 'c5', className: 'Grade 3', section: 'A', count: 29, teacher: 'Anjali Desai', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
  { id: 'c6', className: 'Grade 3', section: 'B', count: 28, teacher: 'Nikhil Jain', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
  { id: 'c7', className: 'Grade 4', section: 'A', count: 31, teacher: 'Anjali Desai', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
  { id: 'c8', className: 'Grade 4', section: 'B', count: 27, teacher: 'Meera Nair', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
  { id: 'c9', className: 'Grade 5', section: 'A', count: 32, teacher: 'Rahul Menon', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
  { id: 'c10', className: 'Grade 5', section: 'B', count: 29, teacher: 'Rahul Menon', subjects: ['English', 'Mathematics', 'Science', 'Social Studies'] },
]

export const demoHomework: Homework[] = [
  { id: 'h1', title: 'Fractions practice sheet', instructions: 'Complete questions 1–10 in your workbook.', className: 'Grade 4A', subject: 'Mathematics', assignedDate: '2026-11-29', dueDate: '2026-12-03', submitted: 23, total: 31 },
  { id: 'h2', title: 'My neighbourhood', instructions: 'Write five sentences and draw a map.', className: 'Grade 2B', subject: 'English', assignedDate: '2026-11-28', dueDate: '2026-12-02', submitted: 19, total: 27 },
  { id: 'h3', title: 'Parts of a plant', instructions: 'Label the plant diagram in your science journal.', className: 'Grade 3A', subject: 'Science', assignedDate: '2026-11-27', dueDate: '2026-12-05', submitted: 21, total: 29 },
]

export const demoAnnouncements: Announcement[] = [
  { id: 'a1', title: 'Winter sports day', message: 'Our annual sports day will be held on Friday, 11 December. Students should arrive in their house uniform by 8:00 AM.', audience: 'School-wide', publishedDate: '2026-11-29', archived: false },
  { id: 'a2', title: 'Library book return', message: 'Please return all borrowed library books by Wednesday so we can complete the term inventory.', audience: 'Grades 3–5', publishedDate: '2026-11-27', archived: false },
  { id: 'a3', title: 'Parent-teacher meetings', message: 'Individual meeting slots for the term review are now available through your class teacher.', audience: 'School-wide', publishedDate: '2026-11-24', archived: false },
]
