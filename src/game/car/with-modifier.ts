import { type Trait } from '../defs/trait'
import { levelStat } from './level-stat'
import { type PartInstance } from './part-instance'

/** How much Tuned lifts a part's positive stat and Boost gains. */
const TUNED = 1.5

/** A trait's value on this part: its level lifts positive stats, and Tuned lifts positive stats and Boost by half. */
export const withModifier = (p: PartInstance, t: Trait, value: number) => {
  const v = t.effect.kind === 'stat' ? levelStat(p, value) : value
  return p.mod === 'tuned' && v > 0 && (t.effect.kind === 'stat' || t.effect.kind === 'mult') ? v * TUNED : v
}
