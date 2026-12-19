import { PART } from '../defs/part'
import { type PartInstance } from './part-instance'

/** Which of a part's traits are stats, by index: what a level lifts. */
export const statTraits = (p: PartInstance) => PART[p.defId].traits.flatMap((t, i) => (t.effect.kind === 'stat' ? [i] : []))
