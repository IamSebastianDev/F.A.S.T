import { grain } from '@grainular/grains'
import { readAll } from '../game/career/read-all'
import { type Save } from '../game/career/save'

/** What is on disk, for the save select screen. */
export const saves = grain<(Save | null)[]>(readAll())
