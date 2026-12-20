import { DECK_SIZE } from '../deck-size'
import { RULES } from '../rules'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

/** Pay to take one card out of the race strategy. It cannot go below its minimum size. */
export const scrapCard = (run: Run, i: number): Run | null => {
  const cost = RULES.cardRemoveCost
  if (run.money < cost || run.deck.length <= DECK_SIZE.MIN || i < 0 || i >= run.deck.length) return null
  return { ...run, stats: countStats(run.stats, { spent: cost }), money: run.money - cost, deck: run.deck.filter((_, k) => k !== i) }
}
