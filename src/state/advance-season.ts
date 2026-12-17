import { advance } from '../game/season/advance'
import { updateRun } from './update-run'

/** On from the overview or the results to whatever comes next in the season. */
export const advanceSeason = () => updateRun(advance)
