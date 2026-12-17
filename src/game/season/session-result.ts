import { type Weather } from '../defs/weather-type'

/**
 * What a finished session hands back. `totals` is each driver's summed pace, for the timing sheet; `misses`
 * counts the cards you played that did not fit their section, and `flawlessLaps` the laps without one.
 * `ledAll` is true when you were first after every section.
 */
export type SessionResult = {
  order: string[]
  totals?: Record<string, number>
  condition: number
  avgPace: number
  weather: Weather[]
  misses: number
  flawlessLaps: number
  ledAll: boolean
}
