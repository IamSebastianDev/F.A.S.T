import { type PartInstance } from '../car/part-instance'
import { PART } from '../defs/part'
import { K } from '../career/k'

export const revealAll = (parts: PartInstance[]): PartInstance[] => {
  return parts.map((p) => {
    PART[p.defId].traits.forEach((_, i) => K.learn(p.defId, i))
    return { ...p, defectKnown: true }
  })
}
