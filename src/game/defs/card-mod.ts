import { CARD_MODS } from './card-mods'
import { type ModifierDef } from './modifier-def'

export const CARD_MOD: Record<string, ModifierDef> = Object.fromEntries(CARD_MODS.map((m) => [m.id, m]))
