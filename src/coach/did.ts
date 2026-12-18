import { answer } from './answer'
import { coachLine } from './coach-line'
import { queue } from './queue'

/** The player did what `id` asks for: no need to ask now. If it was never shown, it can still come up another time. */
export const did = (id: string) => {
  queue.lines = queue.lines.filter((q) => q !== id)
  if (coachLine() === id) answer()
}
