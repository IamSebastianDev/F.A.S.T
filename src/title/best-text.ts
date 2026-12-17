import { type Profile } from '../game/career/profile'
import { WEEKENDS } from '../game/weekends'

/** A career's best result in words. */
export const bestText = ({ titles, best }: Profile) => {
  if (titles > 1) return `Champion ×${titles}`
  if (titles === 1) return 'Champion'
  if (best > 0) return `Weekend ${Math.min(best, WEEKENDS)} of ${WEEKENDS}`
  return 'No races yet'
}
