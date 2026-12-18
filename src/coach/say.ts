import { coachLine } from './coach-line'
import { fresh } from './fresh'
import { queue } from './queue'
import { show } from './show'
import { unheard } from './unheard'

/** Say a line, or what is left of the series it starts, unless it is already waiting or hints are off. */
export const say = (id: string) => {
  const line = unheard(id)
  if (!line || !fresh(line)) return
  if (coachLine()) return void queue.lines.push(line)
  show(line)
}
