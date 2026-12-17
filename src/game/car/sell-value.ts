import { PART } from '../defs/parts'
import { type PartInstance } from './car'

export const sellValue = (p: PartInstance) => Math.max(1, Math.floor(PART[p.defId].cost / 2))
