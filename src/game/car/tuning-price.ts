import { PART_MOD } from '../defs/part-mod'
import { perkWith } from './perk-with'

/** What it costs to tune a part with a modifier. */
export const tuningPrice = (mod: string, perks: string[]) => Math.round((PART_MOD[mod].price ?? 0) * (perkWith(perks, 'tuningCost')?.tuningCost ?? 1))
