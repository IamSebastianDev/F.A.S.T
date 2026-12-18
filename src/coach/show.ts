import { sfx } from '../fx/sfx'
import { coachLine } from './coach-line'

/** Put a line on the radio, or take the radio down when there is none. */
export const show = (id: string | undefined) => {
  coachLine.set(id ?? null)
  if (id) sfx.radio()
}
