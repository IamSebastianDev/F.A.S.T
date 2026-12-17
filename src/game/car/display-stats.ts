import { DEFECT } from '../defs/defects'
import { PART } from '../defs/parts'
import { BASE_STATS, type StatKey } from '../defs/stats'
import { type Trait } from '../defs/traits'
import { type Car, type TraitRef } from './car'
import { scaled } from './trait-conditions'

/** Garage stats: base + unconditional stat traits. `known` filters to what the player has discovered. */
export const displayStats = (car: Car, known?: (ref: TraitRef) => boolean): Record<StatKey, number> => {
  const out = { ...BASE_STATS }
  for (const p of car.parts) {
    const all: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    for (const [t, i] of all) {
      if (t.effect.kind !== 'stat' || t.when) continue
      if (known && !known({ uid: p.uid, trait: i })) continue
      out[t.effect.stat] += scaled(t, car, car.parts.indexOf(p))
    }
  }
  return out
}
