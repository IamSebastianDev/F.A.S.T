import { coachLine } from './coach-line'
import { fresh } from './fresh'
import { lineOf } from './line-of'
import { queue } from './queue'
import { show } from './show'

/** The current line is answered: on to the line it leads to, or the next one waiting. */
export const answer = () => {
  const next = lineOf(coachLine() ?? '')?.then
  if (next && fresh(next)) queue.lines.unshift(next)
  show(queue.lines.shift())
}
