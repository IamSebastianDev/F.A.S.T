import { DEFECT } from '../defs/defect'
import { PART } from '../defs/part'
import { PART_MOD } from '../defs/part-mod'
import { type Trait } from '../defs/trait'
import { type PartInstance } from './part-instance'

type Source = number | 'defect' | 'mod'

/**
 * A part's traits as they fire, each with its index, or `defect` or `mod` for where it comes from: its own traits, a
 * second time when it is Pristine, then its defect and its modifier's. Scoring, the garage's stats and the payslip all
 * read a part through this, and each picks the effects it cares about.
 */
export const partTraits = (p: PartInstance): [Trait, Source][] => {
  const gone = (t: Trait) => p.mod === 'stripped' && ['mult', 'xmult', 'amp'].includes(t.effect.kind)
  const own = PART[p.defId].traits.map((t, i): [Trait, Source] => [t, i]).filter(([t]) => !gone(t))
  const all = p.mod === 'pristine' ? [...own, ...own] : [...own]
  if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
  if (p.mod) for (const t of PART_MOD[p.mod].traits ?? []) all.push([t, 'mod'])
  return p.mod === 'reinforced' ? all.filter(([t]) => t.effect.kind !== 'wear') : all
}
