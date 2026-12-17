import { K } from '../career/profile'
import { type Run } from './run'
import { rollShop } from './shop'

/** Results → the overview of the next session (or the end screen); overview → the garage. */
export const advance = (run: Run): Run => {
  if (run.stage === 'overview') return { ...run, stage: 'shop' }
  const s = run.summary
  if (run.stage !== 'results' || !s) return run
  if (s.outcome !== 'continue') return { ...run, stage: s.outcome }
  const nextWeekend = run.sessionIdx === 2
  const weekend = nextWeekend ? run.weekend + 1 : run.weekend
  return { ...run, weekend, sessionIdx: nextWeekend ? 0 : run.sessionIdx + 1, stage: 'overview', summary: null, shop: rollShop(weekend, run.crew, K.isUnlocked) }
}
