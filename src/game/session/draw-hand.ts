import { type Rng } from './rng'
import { shuffle } from './shuffle'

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
