import { partSlots, reveals } from '../car/crew-perks'
import { sellValue } from '../car/sell-value'
import { CREW_SLOTS, MAX_DECK, MIN_DECK, RULES } from '../constants'
import { CARD } from '../defs/cards'
import { CREW } from '../defs/crew'
import { PART } from '../defs/parts'
import { K } from '../career/profile'
import { revealAll } from './discover'
import { type Run } from './run'
import { rollShop } from './shop'

export const buyPart = (run: Run, i: number, at?: number): Run | null => {
  const offer = run.shop.parts[i]
  if (!offer || run.money < PART[offer.defId].cost || run.parts.length >= partSlots(run.crew)) return null
  K.see(offer.defId)
  let parts = [...run.parts]
  parts.splice(Math.min(at ?? parts.length, parts.length), 0, offer)
  if (reveals(run.crew)) parts = revealAll(parts)
  return { ...run, money: run.money - PART[offer.defId].cost, parts, shop: { ...run.shop, parts: run.shop.parts.map((p, k) => (k === i ? null : p)) } }
}

/** Drag a fitted part to another bay; everything between shifts along. */
export const movePartTo = (run: Run, uid: string, index: number): Run | null => {
  const from = run.parts.findIndex((p) => p.uid === uid)
  const to = Math.min(index, run.parts.length - 1)
  if (from < 0 || from === to) return null
  const parts = [...run.parts]
  const [p] = parts.splice(from, 1)
  parts.splice(to, 0, p)
  return { ...run, parts }
}

export const buyCrew = (run: Run): Run | null => {
  const id = run.shop.crew
  if (!id || run.money < CREW[id].cost || run.crew.length >= CREW_SLOTS) return null
  const crew = [...run.crew, id]
  return { ...run, money: run.money - CREW[id].cost, crew, parts: CREW[id].reveal ? revealAll(run.parts) : run.parts, shop: { ...run.shop, crew: null } }
}

export const buyCard = (run: Run, i: number): Run | null => {
  const id = run.shop.cards[i]
  if (!id || run.money < CARD[id].cost || run.deck.length >= MAX_DECK) return null
  return { ...run, money: run.money - CARD[id].cost, deck: [...run.deck, id], shop: { ...run.shop, cards: run.shop.cards.map((c, k) => (k === i ? null : c)) } }
}

export const reroll = (run: Run): Run | null => {
  if (run.money < run.shop.reroll) return null
  return { ...run, money: run.money - run.shop.reroll, shop: rollShop(run.weekend, run.crew, K.isUnlocked, run.shop.reroll + 1) }
}

export const sellPart = (run: Run, uid: string): Run => {
  const p = run.parts.find((x) => x.uid === uid)
  return p ? { ...run, money: run.money + sellValue(p), parts: run.parts.filter((x) => x !== p) } : run
}

export const movePart = (run: Run, uid: string, dir: -1 | 1): Run => {
  const i = run.parts.findIndex((p) => p.uid === uid)
  const j = i + dir
  if (i < 0 || j < 0 || j >= run.parts.length) return run
  const parts = [...run.parts]
  ;[parts[i], parts[j]] = [parts[j], parts[i]]
  return { ...run, parts }
}

export const fireCrew = (run: Run, id: string): Run | null => {
  const crew = run.crew.filter((c) => c !== id)
  if (run.parts.length > partSlots(crew)) return null
  return { ...run, crew }
}

/** Remove one card from the deck for $1. The deck cannot go below its minimum size. */
export const sellCard = (run: Run, i: number): Run | null => {
  if (run.deck.length <= MIN_DECK || i < 0 || i >= run.deck.length) return null
  return { ...run, money: run.money + RULES.cardSellValue, deck: run.deck.filter((_, k) => k !== i) }
}
