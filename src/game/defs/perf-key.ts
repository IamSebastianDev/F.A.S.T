import { type StatKey } from './stat-key'

/** The stats a section can ask for. Reliability only affects wear. */
export type PerfKey = Exclude<StatKey, 'reliability'>
