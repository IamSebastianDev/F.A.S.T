import { type Trait } from '../defs/trait'
import { type PartInstance } from './part-instance'

/** How much Tuned lifts a part's positive stat and Boost gains. */
const TUNED = 1.5

/** A trait's value on this part, after its modifier: Tuned lifts positive stat and Boost gains by half. */
export const withModifier = (p: PartInstance, t: Trait, value: number) =>
  p.mod === 'tuned' && value > 0 && (t.effect.kind === 'stat' || t.effect.kind === 'mult') ? value * TUNED : value
