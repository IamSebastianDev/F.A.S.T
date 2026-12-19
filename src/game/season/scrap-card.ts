import { DECK_SIZE } from '../deck-size'
import { RULES } from '../rules'
import { type Run } from './run'

/** Take one card out of the race strategy, for race points. It cannot go below its minimum size. */
export const scrapCard = (run: Run, i: number): Run | null => {
  if (run.racePoints < RULES.cardRemoveCost || run.deck.length <= DECK_SIZE.MIN || i < 0 || i >= run.deck.length) return null
  return { ...run, racePoints: run.racePoints - RULES.cardRemoveCost, deck: run.deck.filter((_, k) => k !== i) }
}
