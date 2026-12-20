import { baseWear } from '../scoring/base-wear'
import { type Car } from './car'
import { displayStats } from './display-stats'
import { partTraits } from './part-traits'
import { scaled } from './scaled'
import { type TraitRef } from './trait-ref'
import { triggers } from './triggers'
import { withModifier } from './with-modifier'

/** Wear on an ordinary section, for the garage: from Reliability and the parts' unconditional wear, as far as it is known. */
export const displayWear = (car: Car, sectionsPerLap: number, known: (ref: TraitRef) => boolean): number => {
  const extra = car.parts.flatMap((p, bay) =>
    partTraits(p)
      .filter(([t, i]) => t.effect.kind === 'wear' && !t.when && i !== 'mod' && known({ uid: p.uid, trait: i }))
      .map(([t]) => withModifier(p, t, scaled(t, car, bay)) * triggers(car, bay, false) / sectionsPerLap),
  )
  return Math.max(0, Math.round(extra.reduce((a, b) => a + b, baseWear(displayStats(car, known).reliability))))
}
