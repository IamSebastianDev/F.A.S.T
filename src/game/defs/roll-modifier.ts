import rules from '../../content/rules.json'
import { type ModifierDef } from './modifier-def'
import { pickModifier } from './pick-modifier'

/** Whether a shop offer comes with a modifier (`modifierChance` in rules.json), and if so which. */
export const rollModifier = (list: ModifierDef[], rng: () => number): string | null => (rng() >= rules.modifierChance ? null : pickModifier(list, rng))
