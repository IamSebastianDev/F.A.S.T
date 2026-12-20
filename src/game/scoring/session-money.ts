import { actingCrew } from '../car/acting-crew'
import { type Car } from '../car/car'
import { type TraitRef } from '../car/trait-ref'
import { partTraits } from '../car/part-traits'
import { withModifier } from '../car/with-modifier'
import { scaled } from '../car/scaled'
import { CREW } from '../defs/crew'
import { DEFECT } from '../defs/defect'
import { PART } from '../defs/part'

/** Per-session cash traits. A Pristine part pays twice, like every other effect it has. */
export const sessionMoney = (car: Car): { label: string; amount: number; ref?: TraitRef }[] => {
  const out: { label: string; amount: number; ref?: TraitRef }[] = []
  car.parts.forEach((p, bay) => {
    for (const [t, i] of partTraits(p)) {
      if (t.effect.kind !== 'money' || i === 'mod') continue
      const v = withModifier(p, t, scaled(t, car, bay))
      if (v !== 0) out.push({ label: i === 'defect' ? DEFECT[p.defect!].name : PART[p.defId].name, amount: v, ref: { uid: p.uid, trait: i } })
    }
  })
  for (const { id, as } of actingCrew(car.crew)) if (CREW[as].income) out.push({ label: CREW[id].name, amount: CREW[as].income! })
  return out
}
