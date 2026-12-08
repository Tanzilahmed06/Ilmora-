import type { Teacher } from '../types'
import { listRecords, saveRecords } from './api'

export const getTeachers = (): Promise<Teacher[]> => listRecords<Teacher>('teachers')
export const saveTeacher = (teacher: Teacher): Promise<Teacher[]> => saveRecords('teachers', teacher)
