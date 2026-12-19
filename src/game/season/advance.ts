import { K } from '../career/k'
import { RULES } from '../rules'
import { seeded } from '../session/seeded'
import { perkOffers } from './perk-offers'
import { type Run } from './run'
import { rollShop } from './roll-shop'

/** Results → the overview of the next session, by way of a perk after a race (or the end screen); overview → the garage. */
export const advance = (run: Run): Run => {
  if (run.stage === 'overview') return { ...run, stage: 'shop' }
  const s = run.summary
  if (run.stage !== 'results' || !s) return run
  if (s.outcome !== 'continue') return { ...run, stage: s.outcome }
  const nextWeekend = run.sessionIdx === 2
  const weekend = nextWeekend ? run.weekend + 1 : run.weekend
  const sessionIdx = nextWeekend ? 0 : run.sessionIdx + 1
  // Seeded, so working this out twice (the autosave, then Continue) gives the same shop.
  const shop = rollShop(weekend, run, K.isUnlocked, RULES.rerollCost, seeded(run.seed, 'shop', weekend, sessionIdx))
  const next: Run = { ...run, weekend, sessionIdx, stage: 'overview', summary: null, shop }
  return nextWeekend && perkOffers(next).length ? { ...next, stage: 'perks' } : next
}
