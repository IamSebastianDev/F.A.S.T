import { type PartInstance } from '../car/part-instance'
import { newUid } from '../car/new-uid'
import { RULES } from '../rules'
import { CARDS } from '../defs/cards'
import { CREWS } from '../defs/crews'
import { DEFECTS } from '../defs/defects'
import { CARD_MODS } from '../defs/card-mods'
import { PART_MODS } from '../defs/part-mods'
import { pickModifier } from '../defs/pick-modifier'
import { rollModifier } from '../defs/roll-modifier'
import { PART } from '../defs/part'
import { PARTS } from '../defs/parts'
import { type Rarity } from '../defs/rarity'
import { type PartDef } from '../defs/part-def'
import { pick } from '../session/pick'
import { type Rng } from '../session/rng'
import { type Shop } from './shop'

const RARITIES = Object.keys(RULES.shop.rarity) as Rarity[]

/** A rarity by weight; each weight is [base, change per weekend]. Rarities left out cannot come up. */
const rollRarity = (weekend: number, rng: Rng, without: Rarity[]): Rarity => {
  const w = (Object.entries(RULES.shop.rarity) as [Rarity, number[]][])
    .filter(([k]) => !without.includes(k))
    .map(([k, [base, per]]): [Rarity, number] => [k, Math.max(0, base + per * weekend)])
  let r = rng() * w.reduce((a, [, n]) => a + n, 0)
  for (const [k, n] of w) { if ((r -= n) <= 0) return k }
  return 'common'
}

/** One of the items that may still come up, by rarity. A rarity with none of them left cannot come up. */
const rollItem = <T extends { rarity: Rarity }>(weekend: number, offerable: T[], rng: Rng, without: Rarity[]): T => {
  const empty = RARITIES.filter((r) => !offerable.some((x) => x.rarity === r))
  const rarity = rollRarity(weekend, rng, [...without, ...empty])
  return pick(offerable.filter((x) => x.rarity === rarity), rng)
}

const rollPart = (weekend: number, offerable: PartDef[], rng: Rng, without: Rarity[]): PartInstance => {
  const def = rollItem(weekend, offerable, rng, without)
  const defect = rng() < RULES.shop.defectChance ? pick(DEFECTS, rng).id : null
  return { uid: newUid(), defId: def.id, defect, defectKnown: false, mod: rollModifier(PART_MODS, rng) }
}

/**
 * A shop's parts. No part shows up while it is installed, nor twice in one shop, so a car never holds two of
 * the same; and no more legendaries than the rules allow in one shop, none at all in a restock.
 */
const rollParts = (weekend: number, installed: string[], unlocked: (id: string) => boolean, rng: Rng, restock: boolean): (PartInstance | null)[] => {
  const parts: PartInstance[] = []
  for (let i = 0; i < RULES.shop.parts; i++) {
    const taken = [...installed, ...parts.map((p) => p.defId)]
    const offerable = PARTS.filter((p) => !taken.includes(p.id) && (!p.unlock || unlocked(p.id)))
    if (!offerable.length) break
    const legendaries = parts.filter((p) => PART[p.defId].rarity === 'legendary').length
    parts.push(rollPart(weekend, offerable, rng, restock || legendaries >= RULES.shop.maxLegendary ? ['legendary'] : []))
  }
  // Every part already on the car or in the shop: the rest of the shelf stays empty.
  return Array.from({ length: RULES.shop.parts }, (_, i) => parts[i] ?? null)
}

/**
 * A shop for the car as it is: its crew and installed parts are not offered again. Crew are as rare as parts of the same
 * rarity. Legendaries only come with a new
 * delivery, so restocking cannot dig for them.
 */
export const rollShop = (weekend: number, car: { crew: string[]; parts: PartInstance[] }, unlocked: (id: string) => boolean, reroll: number, rng: Rng, restock = false): Shop => {
  const free = CREWS.filter((c) => !car.crew.includes(c.id))
  return {
    parts: rollParts(weekend, car.parts.map((p) => p.defId), unlocked, rng, restock),
    crew: free.length ? rollItem(weekend, free, rng, restock ? ['legendary'] : []).id : null,
    cards: Array.from({ length: RULES.shop.cards }, () => {
      const id = pick(CARDS, rng).id
      const mod = rollModifier(CARD_MODS, rng)
      return mod ? `${id}:${mod}` : id
    }),
    tuning: pickModifier(PART_MODS, rng),
    reroll,
  }
}
