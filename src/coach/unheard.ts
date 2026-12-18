import { K } from '../game/career/k'
import { COACH } from './coach'

/** The first line not heard yet, from `id` along the lines it leads to: a series that was cut short goes on where it stopped. */
export const unheard = (id: string): string | undefined => {
  let at: string | undefined = id
  while (at && K.heard(at)) at = COACH.lines[at]?.then
  return at
}
