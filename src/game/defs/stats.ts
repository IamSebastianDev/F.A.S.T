import statsJson from '../../content/stats.json'
import { type StatKey } from './stat-key'

export const STATS = Object.keys(statsJson) as StatKey[]
