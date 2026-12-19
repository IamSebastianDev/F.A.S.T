import { nextLevel } from '../car/next-level'
import { perkWith } from '../car/perk-with'
import { statTraits } from '../car/stat-traits'
import { seeded } from '../session/seeded'
import { countStats } from '../stats/count-stats'
import { knownIn } from './known-in'
import { type Run } from './run'
import { type UpgradeOutcome } from './upgrade-outcome'

/**
 * Spend race points on a fitted part's next level. It can break instead, and is back to standard then, unless a
 * lucky wrench saves it. Only a part with a stat the player has seen can be upgraded. The luck comes from the season's
 * seed and how often it was tried, so loading a save does not change it.
 */
export const upgradePart = (run: Run, uid: string): { run: Run; outcome: UpgradeOutcome } | null => {
  const part = run.parts.find((p) => p.uid === uid)
  const next = part && nextLevel(part)
  if (!part || !next || run.racePoints < next.cost || !statTraits(part).some((trait) => knownIn(run)({ uid, trait }))) return null
  const tries = run.stats.partsUpgraded + run.stats.partsBroken + run.stats.partsSaved
  const breaks = seeded(run.seed, 'upgrade', tries)() < next.risk
  const saved = breaks && run.wrenchUsed !== run.weekend && !!perkWith(run.perks, 'wrench')
  const outcome = !breaks ? 'up' : saved ? 'saved' : 'broke'
  const level = { up: part.level + 1, saved: part.level, broke: 0 }[outcome]
  return {
    outcome,
    run: {
      ...run,
      racePoints: run.racePoints - next.cost,
      wrenchUsed: saved ? run.weekend : run.wrenchUsed,
      parts: run.parts.map((p) => (p === part ? { ...p, level } : p)),
      stats: countStats(run.stats, { up: { partsUpgraded: 1 }, saved: { partsSaved: 1 }, broke: { partsBroken: 1 } }[outcome]),
    },
  }
}
