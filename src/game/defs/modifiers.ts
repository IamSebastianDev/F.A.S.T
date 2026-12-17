import modifiersJson from '../../content/modifiers.json'
import rules from '../../content/rules.json'

/**
 * A modifier a part or card can come with from the shop. What each id does is the scoring's business;
 * the content gives its name, text, colour, how likely it is against the others, and how much it adds to the price.
 */
export type ModifierDef = { id: string; name: string; text: string; color: string; weight: number; cost: number }

const mods = modifiersJson as unknown as { parts: ModifierDef[]; cards: ModifierDef[] }

export const PART_MODS = mods.parts
export const CARD_MODS = mods.cards

export const PART_MOD: Record<string, ModifierDef> = Object.fromEntries(PART_MODS.map((m) => [m.id, m]))
export const CARD_MOD: Record<string, ModifierDef> = Object.fromEntries(CARD_MODS.map((m) => [m.id, m]))

/** Whether a shop offer comes with a modifier (`modifierChance` in rules.json), and if so which, by weight. */
export const rollModifier = (list: ModifierDef[], rng: () => number): string | null => {
  if (rng() >= rules.modifierChance) return null
  let r = rng() * list.reduce((sum, m) => sum + m.weight, 0)
  return list.find((m) => (r -= m.weight) < 0)?.id ?? list[list.length - 1].id
}
