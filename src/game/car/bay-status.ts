import { PART } from '../defs/part'
import { type Car } from './car'
import { type TraitRef } from './trait-ref'
import { bayActive } from './bay-active'
import { countFor } from './count-for'

/**
 * Does this part's bay matter, and is it currently in a good one?
 * 'on' / 'off' for parts with a (known) positional trait, null otherwise.
 */
export const bayStatus = (car: Car, bay: number, known: (ref: TraitRef) => boolean): 'on' | 'off' | null => {
  const p = car.parts[bay]
  let status: 'on' | 'off' | null = null
  PART[p.defId].traits.forEach((t, i) => {
    if (!known({ uid: p.uid, trait: i })) return
    const positional = t.when?.bay || t.when?.after || t.per === 'before' || t.per === 'after' || t.effect.kind === 'amp'
    if (!positional) return
    const ok = t.effect.kind === 'amp' ? bay < car.parts.length - 1
      : bayActive(t.when, car, bay) && (t.per !== 'before' && t.per !== 'after' ? true : countFor(t.per, car, bay) > 0)
    if (ok) status = 'on'
    else status ??= 'off'
  })
  return status
}
