import { type PartInstance } from '../car/car'
import { newUid } from '../car/new-uid'
import { RULES } from '../constants'
import { CARDS } from '../defs/cards'
import { CREWS } from '../defs/crew'
import { DEFECTS } from '../defs/defects'
import { CARD_MODS, PART_MODS, rollModifier } from '../defs/modifiers'
import { PARTS, type Rarity } from '../defs/parts'
import { pick, type Rng } from '../session/rng'

export type Shop = { parts: (PartInstance | null)[]; crew: string | null; cards: (string | null)[]; reroll: number }

const rollRarity = (weekend: number, rng: Rng): Rarity => {
  // Each rarity's weight is [base, change per weekend].
  const w = (Object.entries(RULES.shop.rarity) as [Rarity, number[]][]).map(([k, [base, per]]): [Rarity, number] => [k, Math.max(0, base + per * weekend)])
  let r = rng() * w.reduce((a, [, n]) => a + n, 0)
  for (const [k, n] of w) { if ((r -= n) <= 0) return k }
  return 'common'
}

export const rollPart = (weekend: number, unlocked: (id: string) => boolean, rng: Rng = Math.random): PartInstance => {
  const rarity = rollRarity(weekend, rng)
  const pool = PARTS.filter((p) => p.rarity === rarity && (!p.unlock || unlocked(p.id)))
  const def = pick(pool, rng)
  const defect = rng() < RULES.shop.defectChance ? pick(DEFECTS, rng).id : null
  return { uid: newUid(), defId: def.id, defect, defectKnown: false, mod: rollModifier(PART_MODS, rng) }
}

export const rollShop = (weekend: number, crew: string[], unlocked: (id: string) => boolean, reroll: number = RULES.rerollCost, rng: Rng = Math.random): Shop => {
  const free = CREWS.filter((c) => !crew.includes(c.id))
  return {
    parts: Array.from({ length: RULES.shop.parts }, () => rollPart(weekend, unlocked, rng)),
    crew: free.length ? pick(free, rng).id : null,
    cards: Array.from({ length: RULES.shop.cards }, () => {
      const id = pick(CARDS, rng).id
      const mod = rollModifier(CARD_MODS, rng)
      return mod ? `${id}:${mod}` : id
    }),
    reroll,
  }
}
