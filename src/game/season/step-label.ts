import { RULES } from '../rules'
import { WEEKENDS } from '../weekends'
import { type Run } from './run'
import { inLadder } from './in-ladder'
import { roundOf } from './round-of'

/** Where the run stands, for the top bars: the weekend of the season, or the round of the ladder. */
export const stepLabel = (run: Run) => (inLadder(run) ? `Legend ${roundOf(run)}/${RULES.legends.rounds}` : `Weekend ${run.weekend}/${WEEKENDS}`)
