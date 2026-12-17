import { type Car, type TraitRef } from '../car/car'
import { scaled } from '../car/trait-conditions'
import { CREW } from '../defs/crew'
import { DEFECT } from '../defs/defects'
import { PART } from '../defs/parts'
import { type Trait } from '../defs/traits'

/** Per-session cash traits. */
export const sessionMoney = (car: Car): { label: string; amount: number; ref?: TraitRef }[] => {
  const out: { label: string; amount: number; ref?: TraitRef }[] = []
  for (const p of car.parts) {
    const all: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    for (const [t, i] of all) {
      if (t.effect.kind !== 'money') continue
      const v = scaled(t, car, car.parts.indexOf(p))
      if (v !== 0) out.push({ label: i === 'defect' ? DEFECT[p.defect!].name : PART[p.defId].name, amount: v, ref: { uid: p.uid, trait: i } })
    }
  }
  for (const id of car.crew) if (CREW[id].income) out.push({ label: CREW[id].name, amount: CREW[id].income! })
  return out
}
