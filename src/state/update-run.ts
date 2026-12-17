import { type Run } from '../game/season/run'
import { run } from './run'

/** Change the season, if there is one. */
export const updateRun = (next: (r: Run) => Run) => run.update((r) => (r ? next(r) : r))
