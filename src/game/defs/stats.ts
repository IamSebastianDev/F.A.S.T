import statsJson from '../../content/stats.json'

// Types and loaders for the game's content. The content itself is plain JSON in src/content;
// nothing in those files is code, and the engine reads every rule from them.
export type StatKey = 'power' | 'accel' | 'top' | 'handling' | 'braking' | 'reliability'

export type PerfKey = Exclude<StatKey, 'reliability'>

export const PERF: PerfKey[] = ['power', 'accel', 'top', 'handling', 'braking']

export const STATS: StatKey[] = [...PERF, 'reliability']

const stats = statsJson as Record<StatKey, { name: string; short: string; base: number }>

const statField = <K extends 'name' | 'short' | 'base'>(k: K) => Object.fromEntries(STATS.map((s) => [s, stats[s][k]])) as Record<StatKey, (typeof stats)[StatKey][K]>

export const STAT_NAME = statField('name')

export const STAT_SHORT = statField('short')

export const BASE_STATS = statField('base')
