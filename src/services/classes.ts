import type { ClassRoom } from '../types'
import { listRecords } from './api'

export const getClasses = (): Promise<ClassRoom[]> => listRecords<ClassRoom>('classes')
