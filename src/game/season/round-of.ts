import { WEEKENDS } from '../weekends'
import { type Run } from './run'
import { inLadder } from './in-ladder'

/** The round of the ladder, 1 to 7; 0 during the season. */
export const roundOf = (run: Run) => (inLadder(run) ? run.weekend - WEEKENDS : 0)
