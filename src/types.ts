export type RecordStatus = 'Active' | 'Inactive'
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused'

export interface Student {
  id: string
  name: string
  admissionNo: string
  className: string
  section: string
  guardian: string
  phone: string
  status: RecordStatus
  loginEmail?: string
}

export interface Teacher {
  id: string
  name: string
  employeeId: string
  subjects: string
  classes: string
  email: string
  phone: string
  status: RecordStatus
}

export interface ClassRoom {
  id: string
  className: string
  section: string
  count: number
  teacher: string
  subjects: string[]
}

export interface AttendanceRecord {
  studentId: string
  date: string
  status: AttendanceStatus
}

export interface Homework {
  id: string
  title: string
  instructions: string
  className: string
  subject: string
  assignedDate: string
  dueDate: string
  submitted: number
  total: number
}

export interface Announcement {
  id: string
  title: string
  message: string
  audience: string
  publishedDate: string
  archived: boolean
}
