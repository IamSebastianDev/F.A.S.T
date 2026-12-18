import { DECK_SIZE } from '../deck-size'
import { CARD } from '../defs/card'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

export const buyCard = (run: Run, i: number): Run | null => {
  const id = run.shop.cards[i]
  if (!id || run.money < CARD[id].cost || run.deck.length >= DECK_SIZE.MAX) return null
  const stats = countStats(run.stats, { cardsBought: 1, spent: CARD[id].cost })
  return { ...run, stats, money: run.money - CARD[id].cost, deck: [...run.deck, id], shop: { ...run.shop, cards: run.shop.cards.map((c, k) => (k === i ? null : c)) } }
}
