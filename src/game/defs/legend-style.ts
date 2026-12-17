import { type SectionType } from './section-type'
import { type Weather } from './weather-type'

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
