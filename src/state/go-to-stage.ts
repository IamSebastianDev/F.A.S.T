import { type Run } from '../game/season/run'
import { updateRun } from './update-run'

/** Move the season to another stage, e.g. from the garage to the session. */
export const goToStage = (stage: Run['stage']) => () => updateRun((r) => ({ ...r, stage }))
