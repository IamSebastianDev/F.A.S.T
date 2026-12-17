import { PART } from '../defs/parts'
import { PART_MOD } from '../defs/modifiers'
import { type PartInstance } from './car'

/** What a part costs in the shop: its price, raised by its modifier. */
export const partPrice = (p: PartInstance) => Math.round(PART[p.defId].cost * (p.mod ? PART_MOD[p.mod].cost : 1))

/** Half the price back, or all of it for a gilded part. */
export const sellValue = (p: PartInstance) => (p.mod === 'gilded' ? partPrice(p) : Math.max(1, Math.floor(PART[p.defId].cost / 2)))
