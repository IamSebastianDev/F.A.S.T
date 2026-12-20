import { type Trait } from '../defs/trait'
import { type PartInstance } from './part-instance'

/** How much Stripped lifts a part's stats. */
const STRIPPED = 4

/** A trait's value on this part, after its modifier. What the part takes away stays as it is. */
export const withModifier = (p: PartInstance, t: Trait, value: number) => {
  if (value <= 0) return value
  const { kind } = t.effect
  if (p.mod === 'stripped' && kind === 'stat') return value * STRIPPED
  return value
}
