import { K } from '../game/career/k'
import { sfx } from '../fx/sfx'
import { coachLine } from './coach-line'
import { COACH } from './coach'

/** Put a line on the radio, or take the radio down when there is none. */
export const show = (id: string | undefined) => {
  coachLine.set(id ?? null)
  if (!id) return
  if (COACH.lines[id]) K.hear(id)
  sfx.radio()
}
