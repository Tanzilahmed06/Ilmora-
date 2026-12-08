import type { Homework } from '../types'
import { listRecords, saveRecords } from './api'

export const getHomework = (): Promise<Homework[]> => listRecords<Homework>('homework')
export const saveHomework = (assignment: Homework): Promise<Homework[]> => saveRecords('homework', assignment)
