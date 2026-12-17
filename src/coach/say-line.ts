import { type CoachLine } from './coach-line-type'
import { coachLine } from './coach-line'
import { queue } from './queue'
import { show } from './show'
import { spoken } from './spoken'

/** Put a line on the radio that is not in coach.json; it waits its turn like any other. */
export const sayLine = (id: string, line: CoachLine) => {
  spoken[id] = line
  if (coachLine() === id || queue.lines.includes(id)) return
  if (coachLine()) return void queue.lines.push(id)
  show(id)
}
