import { startLadder } from '../game/season/start-ladder'
import { updateRun } from './update-run'

/** After the title: take on the legends. */
export const takeOnLegends = () => updateRun(startLadder)
