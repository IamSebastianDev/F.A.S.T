import { store } from '../platform/store'
import { ACHIEVEMENTS_KEY } from './achievements-key'
import { achievements } from './achievements'
import { type Progress } from './progress'

/** Store the achievements record. */
export const saveProgress = (next: Progress) => {
  achievements.set(next)
  store.set(ACHIEVEMENTS_KEY, JSON.stringify(next))
}
