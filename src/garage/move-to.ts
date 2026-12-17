import { movePartTo } from '../game/season/move-part-to'
import { sfx } from '../fx/sfx'
import { act } from '../state/act'
import { land } from './land'

/** Drop a fitted part on another bay. */
export const moveTo = (uid: string, bay: number) => {
  if (act((r) => movePartTo(r, uid, bay), sfx.select)) land(uid)
}
