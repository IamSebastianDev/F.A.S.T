import { growStacks } from '../car/grow-stacks'
import { sellValue } from '../car/sell-value'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

export const sellPart = (run: Run, uid: string): Run => {
  const p = run.parts.find((x) => x.uid === uid)
  if (!p) return run
  const stats = countStats(run.stats, { partsSold: 1, earned: sellValue(p, run.perks) })
  return { ...run, stats, stacks: growStacks(run.crew, run.stacks, 'sell'), money: run.money + sellValue(p, run.perks), parts: run.parts.filter((x) => x !== p) }
}
