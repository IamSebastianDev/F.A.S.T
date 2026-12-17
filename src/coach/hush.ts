import { coachLine } from './coach-line'
import { queue } from './queue'

/** A new screen: anything unsaid is dropped. It is not marked as heard, so it comes back when it applies again. */
export const hush = () => {
  queue.lines = []
  coachLine.set(null)
}
