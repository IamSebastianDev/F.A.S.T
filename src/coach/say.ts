import { coachLine } from './coach-line'
import { fresh } from './fresh'
import { queue } from './queue'
import { show } from './show'

/** Say a line, unless this career has heard it, it is already waiting, or hints are off. */
export const say = (id: string) => {
  if (!fresh(id)) return
  if (coachLine()) return void queue.lines.push(id)
  show(id)
}
