import { type Trait } from '../defs/trait'
import { type Car } from './car'
import { countFor } from './count-for'

export const scaled = (t: Trait, car: Car, bay = -1, streak = 0, pos = 1, stack = 0): number => {
  const e = t.effect
  if (e.kind === 'weatherproof') return 0
  if (e.kind === 'amp') return e.amount
  // A ×Boost that scales compounds: ×1.2 per part is ×1.2 × 1.2 × …
  if (e.kind === 'xmult') return t.per ? e.amount ** countFor(t.per, car, bay, streak, pos, stack) : e.amount
  let v = e.amount * countFor(t.per, car, bay, streak, pos, stack)
  if (t.cap) v = Math.sign(v) * Math.min(Math.abs(v), t.cap)
  return v
}
