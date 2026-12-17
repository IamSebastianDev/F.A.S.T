import { DEFECT } from '../defs/defect'
import { PART } from '../defs/part'
import { type Trait } from '../defs/trait'
import { type PartInstance } from './part-instance'

/**
 * A part's traits as they fire, each with its index (or `defect`): its own traits, a second time when it is
 * Pristine, then its defect. Scoring, the garage's stats and the payslip all read a part through this, and each
 * picks the effects it cares about.
 */
export const partTraits = (p: PartInstance): [Trait, number | 'defect'][] => {
  const own: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
  const all = p.mod === 'pristine' ? [...own, ...own] : [...own]
  if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
  return all
}
