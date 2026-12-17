import { PART } from '../defs/part'
import { PART_MOD } from '../defs/part-mod'
import { type PartInstance } from './part-instance'

/** What a part costs in the shop: its price, raised by its modifier. */
export const partPrice = (p: PartInstance) => Math.round(PART[p.defId].cost * (p.mod ? PART_MOD[p.mod].cost : 1))
