import { CARD } from '../defs/cards'
import { type SectionType } from '../defs/sections'
import { type Weather } from '../defs/weather'
import { cardFactor } from '../scoring/card-factor'
import { type Rng } from './rng'

export const shuffle = <T>(xs: T[], rng: Rng = Math.random): T[] => {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}

/** Deal a fresh hand for a lap. The pile is reshuffled from the whole deck when it runs short. */
export const drawHand = (pile: string[], deck: string[], n: number, rng: Rng = Math.random): { hand: string[]; pile: string[] } => {
  let rest = [...pile]
  const hand: string[] = []
  while (hand.length < n && hand.length < deck.length) {
    if (!rest.length) {
      // Reshuffle everything that is not already in this hand.
      const held = [...hand]
      rest = shuffle(deck.filter((c) => { const i = held.indexOf(c); if (i < 0) return true; held.splice(i, 1); return false }), rng)
    }
    hand.push(rest.shift()!)
  }
  return { hand, pile: rest }
}

/** The strongest card in hand for a section; used by the balance bot. */
export const bestCard = (hand: string[], section: SectionType, leading: boolean, weather: Weather): number => {
  let best = 0
  let score = -1
  hand.forEach((c, i) => { const f = cardFactor(c, section, { leading, weather }) - CARD[c].wear / 200; if (f > score) { score = f; best = i } })
  return best
}
