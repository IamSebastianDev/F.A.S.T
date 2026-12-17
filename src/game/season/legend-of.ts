import { type LegendDef } from '../defs/legend-def'
import { LEGEND } from '../defs/legend'
import { type Run } from './run'
import { inLadder } from './in-ladder'
import { roundOf } from './round-of'

/** The legend this round is against. */
export const legendOf = (run: Run): LegendDef | null => (inLadder(run) ? LEGEND[run.legends![roundOf(run) - 1]] : null)
