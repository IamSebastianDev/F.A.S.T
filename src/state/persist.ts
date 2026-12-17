import { K } from '../game/career/k'
import { type Save } from '../game/career/save'
import { writeSave } from '../game/career/write-save'
import { career } from './career'
import { saves } from './saves'
import { slot } from './slot'
import { stored } from './stored'

/** Write the open career to its slot. */
export const persist = () => {
  const i = slot()
  if (i == null) return
  const s: Save = { v: 1, profile: K.profile(), run: stored.run, updated: Date.now() }
  writeSave(i, s)
  career.set(s)
  saves.update((all) => all.map((x, k) => (k === i ? s : x)))
}
