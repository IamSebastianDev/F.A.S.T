import { blankProfile } from '../game/career/blank-profile'
import { K } from '../game/career/k'
import { type Profile } from '../game/career/profile'
import { readSave } from '../game/career/read-save'
import { run } from './run'
import { career } from './career'
import { persist } from './persist'
import { slot } from './slot'
import { stored } from './stored'

/** Open a slot's career, or start one in it from `fresh` if it is empty. */
export const openSlot = (i: number, fresh: Profile = blankProfile()) => {
  const s = readSave(i) ?? { v: 1 as const, profile: fresh, run: null, updated: Date.now() }
  stored.run = s.run
  slot.set(i)
  K.use(s.profile, persist)
  career.set(s)
  run.set(null)
}
