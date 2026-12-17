import rules from '../../content/rules.json'
import { type ModifierDef } from './modifier-def'

/** Whether a shop offer comes with a modifier (`modifierChance` in rules.json), and if so which, by weight. */
export const rollModifier = (list: ModifierDef[], rng: () => number): string | null => {
  if (rng() >= rules.modifierChance) return null
  let r = rng() * list.reduce((sum, m) => sum + m.weight, 0)
  return list.find((m) => (r -= m.weight) < 0)?.id ?? list[list.length - 1].id
}
