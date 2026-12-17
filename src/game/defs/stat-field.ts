import statsJson from '../../content/stats.json'
import { type StatKey } from './stat-key'
import { STATS } from './stats'

const stats: Record<StatKey, { name: string; short: string; base: number }> = statsJson

/** One field of stats.json for every stat, by stat. */
export const statField = <K extends 'name' | 'short' | 'base'>(k: K) => Object.fromEntries(STATS.map((s) => [s, stats[s][k]])) as Record<StatKey, (typeof stats)[StatKey][K]>
