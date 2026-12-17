import { movePart } from '../game/season/move-part'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'

/** Shift a fitted part one bay earlier or later. Returns false at either end. */
export const shift = (uid: string, by: -1 | 1) =>
  act((r) => {
    const next = movePart(r, uid, by)
    return next === r ? null : next
  }, sfx.select)
