import { readSave } from './read-save'
import { type Save } from './save'

const SLOTS = 3

export const readAll = (): (Save | null)[] => Array.from({ length: SLOTS }, (_, i) => readSave(i))
