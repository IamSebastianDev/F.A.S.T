import { blankStats } from './blank-stats'
import { mergeStats } from './merge-stats'
import { type Stats } from './stats'

/** The counts with something new added; only what happened needs naming. */
export const countStats = (stats: Stats, happened: Partial<Stats>): Stats => mergeStats(stats, { ...blankStats(), ...happened })
