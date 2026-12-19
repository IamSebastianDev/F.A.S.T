import perksJson from '../../content/perks.json'
import { type PerkDef } from './perk-def'

export const PERKS = perksJson as unknown as PerkDef[]
