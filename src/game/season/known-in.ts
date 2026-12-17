import { type PartInstance } from '../car/part-instance'
import { type TraitRef } from '../car/trait-ref'
import { reveals } from '../car/reveals'
import { K } from '../career/k'
import { type Run } from './run'

/** Is this trait visible to the player right now? */
export const knownIn = (run: Run) => {
  const engineer = reveals(run.crew)
  const all = [...run.parts, ...run.shop.parts.filter((p): p is PartInstance => !!p)]
  return (ref: TraitRef): boolean => {
    if (engineer) return true
    const inst = all.find((p) => p.uid === ref.uid)
    if (!inst) return false
    return ref.trait === 'defect' ? inst.defectKnown : K.knows(inst.defId, ref.trait)
  }
}
