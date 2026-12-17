import { PART } from '../defs/part'
import { type PartInstance } from './part-instance'
import { partPrice } from './part-price'

/** Half the price back, or all of it for a gilded part. */
export const sellValue = (p: PartInstance) => (p.mod === 'gilded' ? partPrice(p) : Math.max(1, Math.floor(PART[p.defId].cost / 2)))
