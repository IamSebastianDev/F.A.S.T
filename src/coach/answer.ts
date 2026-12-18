import { K } from '../game/career/k'
import { COACH } from './coach'
import { coachLine } from './coach-line'
import { fresh } from './fresh'
import { queue } from './queue'
import { show } from './show'
import { unheard } from './unheard'

/** The current line is answered, which is when it counts as heard: on to the line it leads to, or the next one waiting. */
export const answer = () => {
  const id = coachLine()
  const line = id ? COACH.lines[id] : undefined
  if (id && line) K.hear(id)
  const next = line?.then && unheard(line.then)
  if (next && fresh(next)) queue.lines.unshift(next)
  show(queue.lines.shift())
}
