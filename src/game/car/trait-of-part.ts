import { DEFECT } from '../defs/defects'
import { PART } from '../defs/parts'
import { describeTrait } from '../trait-text'
import { type PartInstance } from './car'

export const traitText = (p: PartInstance, i: number | 'defect') =>
  describeTrait(i === 'defect' ? DEFECT[p.defect!].trait : PART[p.defId].traits[i])
