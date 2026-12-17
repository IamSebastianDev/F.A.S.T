import { DECK_SIZE } from '../deck-size'
import { CARD } from '../defs/card'
import { type Run } from './run'

export const buyCard = (run: Run, i: number): Run | null => {
  const id = run.shop.cards[i]
  if (!id || run.money < CARD[id].cost || run.deck.length >= DECK_SIZE.MAX) return null
  return { ...run, money: run.money - CARD[id].cost, deck: [...run.deck, id], shop: { ...run.shop, cards: run.shop.cards.map((c, k) => (k === i ? null : c)) } }
}
