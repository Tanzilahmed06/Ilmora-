import type { Student } from '../types'
import { listRecords, saveRecords } from './api'

export const getStudents = (): Promise<Student[]> => listRecords<Student>('students')
export const saveStudent = (student: Student): Promise<Student[]> => saveRecords('students', student)

export const archiveStudent = async (id: string): Promise<Student[]> => {
  const students = await getStudents()
  const student = students.find((item) => item.id === id)
  if (!student) throw new Error('Student was not found.')
  return saveStudent({ ...student, status: 'Inactive' })
}
