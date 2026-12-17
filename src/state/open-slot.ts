import { blankProfile } from '../game/career/blank-profile'
import { K } from '../game/career/k'
import { readSave } from '../game/career/read-save'
import { run } from './run'
import { career } from './career'
import { persist } from './persist'
import { slot } from './slot'
import { stored } from './stored'

export const openSlot = (i: number) => {
  const s = readSave(i) ?? { v: 1 as const, profile: blankProfile(), run: null, updated: Date.now() }
  stored.run = s.run
  slot.set(i)
  K.use(s.profile, persist)
  career.set(s)
  run.set(null)
}
