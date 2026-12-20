import { type ModifierDef } from './modifier-def'

/** One modifier from a list, by weight. */
export const pickModifier = (list: ModifierDef[], rng: () => number): string => {
  let r = rng() * list.reduce((sum, m) => sum + m.weight, 0)
  return list.find((m) => (r -= m.weight) < 0)?.id ?? list[list.length - 1].id
}
