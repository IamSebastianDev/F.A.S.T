import { type PerfKey } from '../defs/perf-key'
import { type Weather } from '../defs/weather-type'
import { WEATHER } from '../defs/weather'

/** How much a stat counts in this weather. */
export const weatherFactor = (stat: PerfKey, weather: Weather, proof: boolean): number => {
  const f = WEATHER[weather].w[stat] ?? 1
  return proof && f < 1 ? 1 : f
}
