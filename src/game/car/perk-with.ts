import { PERK } from '../defs/perk'
import { type PerkDef } from '../defs/perk-def'

/** The driver's first perk with a given effect, if any. */
export const perkWith = (perks: string[], effect: keyof PerkDef): PerkDef | undefined => perks.map((id) => PERK[id]).find((p) => p[effect])
