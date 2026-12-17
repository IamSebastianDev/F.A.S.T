import { K } from '../game/career/k'
import { settings } from '../settings'
import { answer } from './answer'
import { coachLine } from './coach-line'
import { queue } from './queue'

/** The player did what `id` asked for. */
export const did = (id: string) => {
  // Doing it first counts as having been told.
  if (settings().hints) K.hear(id)
  queue.lines = queue.lines.filter((q) => q !== id)
  if (coachLine() === id) answer()
}
