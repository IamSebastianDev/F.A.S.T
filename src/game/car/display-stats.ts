import { BASE_STATS } from '../defs/base-stats'
import { PERF_STATS } from '../defs/perf-stats'
import { type StatKey } from '../defs/stat-key'
import { type Car } from './car'
import { type TraitRef } from './trait-ref'
import { perkBase } from './perk-base'
import { partTraits } from './part-traits'
import { withModifier } from './with-modifier'
import { scaled } from './scaled'

/** Garage stats: base + perks + unconditional stat traits. `known` filters to what the player has discovered. */
export const displayStats = (car: Car, known?: (ref: TraitRef) => boolean): Record<StatKey, number> => {
  const out = { ...BASE_STATS }
  for (const stat of PERF_STATS) out[stat] += perkBase(car)
  car.parts.forEach((p, bay) => {
    for (const [t, i] of partTraits(p)) {
      if (t.effect.kind !== 'stat' || t.when) continue
      if (known && !known({ uid: p.uid, trait: i })) continue
      out[t.effect.stat] += withModifier(p, t, scaled(t, car, bay))
    }
  })
  return out
}
