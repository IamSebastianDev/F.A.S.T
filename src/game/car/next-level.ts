import { RULES } from '../rules'
import { type PartInstance } from './part-instance'

/** What the part's next level costs, the chance that it breaks instead, and how far it lifts the stats; null at the top. */
export const nextLevel = ({ level }: PartInstance) => {
  const { cost, risk, stats } = RULES.levels
  return level < cost.length ? { cost: cost[level], risk: risk[level], from: stats[level], to: stats[level + 1] } : null
}
