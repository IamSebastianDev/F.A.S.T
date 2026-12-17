import legendsJson from '../../content/legends.json'
import { type DriverDef } from './drivers'
import { type SectionType } from './sections'
import { type Weather } from './weather'

/** How a legend bends a duel. `name` and `text` are what the player is told once they have met them. */
export type LegendStyle = { name: string; text: string } & (
  | { kind: 'clean' }
  | { kind: 'wall' }
  | { kind: 'steady' }
  | { kind: 'gambler'; spread: number }
  | { kind: 'chaser'; factor: number }
  | { kind: 'weather'; weather: Weather; factor: number }
  | { kind: 'section'; section: SectionType; factor: number }
  | { kind: 'lap'; lap: 'first' | 'last'; factor: number }
  | { kind: 'quali'; factor: number; race: number }
)

/** A challenger after the title: a driver with a style and something to say. */
export type LegendDef = DriverDef & {
  style: LegendStyle
  /** Said on the radio before the round, after they beat you, and after you beat them. */
  lines: { intro: string; win: string; lose: string }
}

export const LEGENDS = legendsJson as unknown as LegendDef[]

export const LEGEND: Record<string, LegendDef> = Object.fromEntries(LEGENDS.map((l) => [l.id, l]))
