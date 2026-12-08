import type { Announcement } from '../types'
import { listRecords, saveRecords } from './api'

export const getAnnouncements = (): Promise<Announcement[]> => listRecords<Announcement>('announcements')
export const saveAnnouncement = (announcement: Announcement): Promise<Announcement[]> => saveRecords('announcements', announcement)

export const archiveAnnouncement = async (id: string): Promise<Announcement[]> => {
  const announcements = await getAnnouncements()
  const announcement = announcements.find((item) => item.id === id)
  if (!announcement) throw new Error('Announcement was not found.')
  return saveAnnouncement({ ...announcement, archived: true })
}
