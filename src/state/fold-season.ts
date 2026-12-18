import { K } from '../game/career/k'
import { profileChanges } from '../game/career/profile-changes'
import { stored } from './stored'

/**
 * Let go of the saved season, keeping its counts: they move into the career. A season that ends on track has
 * already done so when it settled (finishSession), and is no longer stored. The caller saves.
 */
export const foldSeason = () => {
  if (stored.run) K.replace(profileChanges.stats(K.profile(), stored.run.stats), true)
  stored.run = null
}
