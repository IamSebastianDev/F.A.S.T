import weatherJson from '../../content/weather.json'
import { type PerfKey } from './perf-key'
import { type Weather } from './weather-type'

type WeatherDef = { name: string; rule: string; w: Partial<Record<PerfKey, number>>; wear: number; color: string; /** Multiplies every +Boost. */ boost?: number }

export const WEATHER: Record<Weather, WeatherDef> = weatherJson
