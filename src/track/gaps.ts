import { orderOf } from '../game/session/order-of'
import { sectionsDone } from '../game/session/sections-done'
import { type Session } from '../game/session/session'

/** The widest the field is spread on screen, as a fraction of a lap. */
const SPREAD = 0.42
/** Extra room per place, so cars queue instead of overlapping. */
const QUEUE_GAP = 0.026
/** How many sections' worth of pace fills the whole spread. */
const PACE_RANGE = 1.5

/** How far behind the leader each car sits, as a fraction of a lap. */
export const gaps = (s: Session): Record<string, number> => {
  const done = sectionsDone(s)
  const lead = Math.max(...s.entrants.map((e) => e.total))
  const range = Math.max(s.refPace, done > 0 ? lead / done : 0) * s.sections.length * PACE_RANGE
  const order = orderOf(s)
  return Object.fromEntries(s.entrants.map((e) => [e.id, Math.min(1, (lead - e.total) / range) * SPREAD + order.indexOf(e.id) * QUEUE_GAP]))
}
