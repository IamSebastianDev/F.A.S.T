import { type PartInstance } from '../car/part-instance'
import { newUid } from '../car/new-uid'
import { RULES } from '../rules'
import { CARDS } from '../defs/cards'
import { CREWS } from '../defs/crews'
import { DEFECTS } from '../defs/defects'
import { CARD_MODS } from '../defs/card-mods'
import { PART_MODS } from '../defs/part-mods'
import { rollModifier } from '../defs/roll-modifier'
import { PART } from '../defs/part'
import { PARTS } from '../defs/parts'
import { type Rarity } from '../defs/rarity'
import { pick } from '../session/pick'
import { type Rng } from '../session/rng'
import { type Shop } from './shop'

/** A rarity by weight; each weight is [base, change per weekend]. Rarities left out cannot come up. */
const rollRarity = (weekend: number, rng: Rng, without: Rarity[]): Rarity => {
  const w = (Object.entries(RULES.shop.rarity) as [Rarity, number[]][])
    .filter(([k]) => !without.includes(k))
    .map(([k, [base, per]]): [Rarity, number] => [k, Math.max(0, base + per * weekend)])
  let r = rng() * w.reduce((a, [, n]) => a + n, 0)
  for (const [k, n] of w) { if ((r -= n) <= 0) return k }
  return 'common'
}

const rollPart = (weekend: number, unlocked: (id: string) => boolean, rng: Rng, without: Rarity[]): PartInstance => {
  const rarity = rollRarity(weekend, rng, without)
  const pool = PARTS.filter((p) => p.rarity === rarity && (!p.unlock || unlocked(p.id)))
  const def = pick(pool, rng)
  const defect = rng() < RULES.shop.defectChance ? pick(DEFECTS, rng).id : null
  return { uid: newUid(), defId: def.id, defect, defectKnown: false, mod: rollModifier(PART_MODS, rng) }
}

/** A shop's parts, with no more legendaries than the rules allow in one shop. */
const rollParts = (weekend: number, unlocked: (id: string) => boolean, rng: Rng): PartInstance[] => {
  const parts: PartInstance[] = []
  for (let i = 0; i < RULES.shop.parts; i++) {
    const legendaries = parts.filter((p) => PART[p.defId].rarity === 'legendary').length
    parts.push(rollPart(weekend, unlocked, rng, legendaries >= RULES.shop.maxLegendary ? ['legendary'] : []))
  }
  return parts
}

export const rollShop = (weekend: number, crew: string[], unlocked: (id: string) => boolean, reroll: number, rng: Rng): Shop => {
  const free = CREWS.filter((c) => !crew.includes(c.id))
  return {
    parts: rollParts(weekend, unlocked, rng),
    crew: free.length ? pick(free, rng).id : null,
    cards: Array.from({ length: RULES.shop.cards }, () => {
      const id = pick(CARDS, rng).id
      const mod = rollModifier(CARD_MODS, rng)
      return mod ? `${id}:${mod}` : id
    }),
    reroll,
  }
}
