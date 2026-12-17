import { DEFECT } from '../defs/defect'
import { PART } from '../defs/part'
import { describeTrait } from '../describe-trait'
import { type PartInstance } from './part-instance'

export const traitText = (p: PartInstance, i: number | 'defect') =>
  describeTrait(i === 'defect' ? DEFECT[p.defect!].trait : PART[p.defId].traits[i])
