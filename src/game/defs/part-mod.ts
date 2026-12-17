import { type ModifierDef } from './modifier-def'
import { PART_MODS } from './part-mods'

export const PART_MOD: Record<string, ModifierDef> = Object.fromEntries(PART_MODS.map((m) => [m.id, m]))
