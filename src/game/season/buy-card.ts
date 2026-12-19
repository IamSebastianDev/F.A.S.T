import { DECK_SIZE } from '../deck-size'
import { CARD } from '../defs/card'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

/** Add an offered card to the race strategy, for race points. */
export const buyCard = (run: Run, i: number): Run | null => {
  const id = run.shop.cards[i]
  if (!id || run.racePoints < CARD[id].cost || run.deck.length >= DECK_SIZE.MAX) return null
  return {
    ...run,
    stats: countStats(run.stats, { cardsBought: 1 }),
    racePoints: run.racePoints - CARD[id].cost,
    deck: [...run.deck, id],
    shop: { ...run.shop, cards: run.shop.cards.map((c, k) => (k === i ? null : c)) },
  }
}
