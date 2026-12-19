import { PART } from '../defs/part'
import { type PartInstance } from './part-instance'
import { partPrice } from './part-price'
import { perkWith } from './perk-with'

/** Half the price back, or all of it for a gilded part or a driver who haggles. */
export const sellValue = (p: PartInstance, perks: string[]) =>
  p.mod === 'gilded' || perkWith(perks, 'fullPrice') ? partPrice(p) : Math.max(1, Math.floor(PART[p.defId].cost / 2))
