import { type Run } from './run'

/** True once the player has taken on the legends. */
export const inLadder = (run: Run) => !!run.legends
