import { BASE_STATS } from '../defs/base-stats'
import { PERF_STATS } from '../defs/perf-stats'
import { type StatKey } from '../defs/stat-key'
import { type Car } from './car'
import { type TraitRef } from './trait-ref'
import { crewBase } from './crew-base'
import { perkBase } from './perk-base'
import { partTraits } from './part-traits'
import { statCounts } from './stat-counts'
import { triggers } from './triggers'
import { withModifier } from './with-modifier'
import { scaled } from './scaled'

/** Garage stats: base + crew and perks + unconditional stat traits. `known` filters to what the player has discovered. */
export const displayStats = (car: Car, known?: (ref: TraitRef) => boolean): Record<StatKey, number> => {
  const out = { ...BASE_STATS }
  for (const stat of PERF_STATS) out[stat] += perkBase(car) + crewBase(car)
  car.parts.forEach((p, bay) => {
    for (const [t, i] of partTraits(p)) {
      if (t.effect.kind !== 'stat' || t.when) continue
      if (known && i !== 'mod' && !known({ uid: p.uid, trait: i })) continue
      const { stat } = t.effect
      const v = withModifier(p, t, scaled(t, car, bay)) * triggers(car, bay, false)
      if (stat === 'reliability') out.reliability += v
      else for (const asked of PERF_STATS) if (statCounts(p, stat, asked)) out[asked] += v
    }
  })
  return out
}
