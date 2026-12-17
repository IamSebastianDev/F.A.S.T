import { DECK_SIZE } from '../deck-size'
import { RULES } from '../rules'
import { type Run } from './run'

/** Remove one card from the deck for $1. The deck cannot go below its minimum size. */
export const sellCard = (run: Run, i: number): Run | null => {
  if (run.deck.length <= DECK_SIZE.MIN || i < 0 || i >= run.deck.length) return null
  return { ...run, money: run.money + RULES.cardSellValue, deck: run.deck.filter((_, k) => k !== i) }
}
