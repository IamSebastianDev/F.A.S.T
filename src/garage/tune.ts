import { did } from '../coach/did'
import { sfx } from '../fx/sfx'
import { tunePart } from '../game/season/tune-part'
import { act } from '../state/act'
import { shake } from '../state/shake'
import { done } from './done'
import { land } from './land'

/** Fit the modifier on offer to a part. */
export const tune = (uid: string) => {
  if (!done(act((r) => tunePart(r, uid), sfx.tune))) return
  land(uid)
  shake()
  did('tuning')
}
