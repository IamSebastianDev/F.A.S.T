import { grain } from '@grainular/grains'
import { migrateLegacy } from '../game/career/migrate-legacy'
import { readAll } from '../game/career/read-all'
import { type Save } from '../game/career/save'

// Older knowledge moves into a slot before the slots are read.
migrateLegacy()

/** What is on disk, for the save select screen. */
export const saves = grain<(Save | null)[]>(readAll())
