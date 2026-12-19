import { RULES } from '../rules'
import { type PartInstance } from './part-instance'

/** A stat the part adds, lifted by its level. What it takes away stays as it is. */
export const levelStat = (p: PartInstance, value: number) => (value > 0 ? Math.round(value * RULES.levels.stats[p.level]) : value)
