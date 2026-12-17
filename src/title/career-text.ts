import { type Profile } from '../game/career/profile'
import { SESSIONS, WEEKENDS } from '../game/constants'
import { PARTS } from '../game/defs/parts'
import { stepLabel } from '../game/season/legends'
import { type Run } from '../game/season/run'

/** Every trait there is to discover. */
export const TRAIT_TOTAL = PARTS.reduce((n, part) => n + part.traits.length, 0)

/** A career's best result in words. */
export const bestText = ({ titles, best }: Profile) => {
  if (titles > 1) return `Champion ×${titles}`
  if (titles === 1) return 'Champion'
  if (best > 0) return `Weekend ${Math.min(best, WEEKENDS)} of ${WEEKENDS}`
  return 'No races yet'
}

/** Where a season in progress stands. */
export const seasonText = (run: Run) => `${stepLabel(run)} · ${SESSIONS[run.sessionIdx]} · $${run.money}`
