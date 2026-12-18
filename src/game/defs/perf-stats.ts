import { type PerfKey } from './perf-key'
import { STATS } from './stats'

/** The stats sections ask for, in order: every stat but Reliability. */
export const PERF_STATS = STATS.filter((stat): stat is PerfKey => stat !== 'reliability')
