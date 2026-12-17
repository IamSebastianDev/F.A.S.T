import { type LegendDef } from './legend-def'
import { LEGENDS } from './legends'

export const LEGEND: Record<string, LegendDef> = Object.fromEntries(LEGENDS.map((l) => [l.id, l]))
