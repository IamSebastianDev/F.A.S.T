import { type Weather } from '../defs/weather-type'
import { type Deeds } from '../session/deeds'

/**
 * What a finished session hands back. `totals` is each driver's summed pace, for the timing sheet; `misses`
 * counts the cards you played that did not fit their section, and `flawlessLaps` the laps without one.
 * `plays` is every card you played, in order. `ledAll` is true when you were first after every section.
 * `deeds` is what earned race points.
 */
export type SessionResult = {
  order: string[]
  totals?: Record<string, number>
  condition: number
  avgPace: number
  weather: Weather[]
  misses: number
  flawlessLaps: number
  plays: { card: string; match: boolean; pace: number }[]
  ledAll: boolean
  deeds: Deeds
}
