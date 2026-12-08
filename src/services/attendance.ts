import type { AttendanceRecord, AttendanceStatus } from '../types'
import { listRecords, saveRecords } from './api'

export const getAttendance = (): Promise<AttendanceRecord[]> => listRecords<AttendanceRecord>('attendance')

export const saveAttendance = (date: string, statuses: Record<string, AttendanceStatus>): Promise<AttendanceRecord[]> => {
  const records = Object.entries(statuses).map(([studentId, status]) => ({ studentId, date, status }))
  return saveRecords('attendance', records)
}
