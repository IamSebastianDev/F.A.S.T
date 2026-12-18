import { K } from '../game/career/k'
import { PART } from '../game/defs/part'
import { PARTS } from '../game/defs/parts'
import { type Run } from '../game/season/run'
import { settings } from '../settings'
import { slot } from './slot'
import { run } from './run'
import { achievements } from './achievements'
import { reportFacts } from './report-facts'
import { saveProgress } from './save-progress'

const TRAIT_TOTAL = PARTS.reduce((n, part) => n + part.traits.length, 0)

/** A season has ended, as champion or knocked out. */
const noteSeason = (r: Run) => {
  const outcome = r.summary?.outcome
  const seed = String(r.seed)
  const now = achievements()
  if ((outcome !== 'champion' && outcome !== 'over') || now.ended.includes(seed)) return
  const key = String(slot() ?? -1)
  const streak = outcome === 'champion' ? (now.streaks[key] ?? 0) + 1 : 0
  saveProgress({ ...now, streaks: { ...now.streaks, [key]: streak }, ended: [...now.ended, seed] })
  reportFacts({
    on: 'season',
    outcome,
    streak,
    rarities: r.parts.map((p) => PART[p.defId].rarity),
    money: r.money,
    slowestSpeed: now.slowest[String(r.seed)] ?? settings().speed,
  })
}

/** Checks that follow the run as it changes: the weekend, the car, and what the career has found. */
const noteRun = (r: Run | null) => {
  if (!r) return
  reportFacts({ on: 'weekend', weekend: r.weekend })
  reportFacts({ on: 'car', parts: r.parts.length, deck: r.deck.length })
  // A career that started with everything unlocked has found nothing itself.
  if (K.profile().open) return void (r.stage === 'results' && noteSeason(r))
  reportFacts({ on: 'traits', known: K.profile().traits.length, total: TRAIT_TOTAL })
  reportFacts({ on: 'seen', seen: PARTS.filter((p) => K.hasSeen(p.id)).length, total: PARTS.length })
  if (r.stage === 'results') noteSeason(r)
}

/** Call once at start. */
export const watchAchievements = () => run.subscribe(noteRun)
