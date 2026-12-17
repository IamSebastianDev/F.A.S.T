import weatherJson from '../../content/weather.json'
import { type PerfKey } from './perf-key'
import { type Weather } from './weather-type'

/** What a weather does: how much each stat counts (`w`), how hard it is on the car (`wear`), and a multiplier on every +Boost. */
type WeatherDef = { name: string; w: Partial<Record<PerfKey, number>>; wear: number; color: string; boost?: number }

export const WEATHER: Record<Weather, WeatherDef> = weatherJson
