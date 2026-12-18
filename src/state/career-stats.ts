import { blankStats } from '../game/stats/blank-stats'
import { mergeStats } from '../game/stats/merge-stats'
import { type Stats } from '../game/stats/stats'
import { career } from './career'

/** Everything the open career has counted: its finished seasons, and the one in progress as last saved. */
export const careerStats = (): Stats => {
  const c = career()
  if (!c) return blankStats()
  return c.run ? mergeStats(c.profile.stats, c.run.stats) : c.profile.stats
}
