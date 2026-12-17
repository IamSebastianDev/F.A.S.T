import modifiersJson from '../../content/modifiers.json'
import { type ModifierDef } from './modifier-def'

/** Every modifier in modifiers.json, for parts and for cards. */
export const MODIFIERS = modifiersJson as unknown as { parts: ModifierDef[]; cards: ModifierDef[] }
