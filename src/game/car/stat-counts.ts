import { type PerfKey } from '../defs/perf-key'
import { type StatKey } from '../defs/stat-key'
import { type PartInstance } from './part-instance'

/** Whether one of a part's stats counts where `asked` is tested: the same stat, or any for an all-round part. */
export const statCounts = (p: PartInstance, stat: StatKey, asked: PerfKey) => stat === asked || (p.mod === 'allround' && stat !== 'reliability')
