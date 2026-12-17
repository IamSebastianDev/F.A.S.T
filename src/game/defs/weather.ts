import weatherJson from '../../content/weather.json'
import { type PerfKey } from './stats'

export type Weather = 'dry' | 'hot' | 'cold' | 'rain' | 'wind' | 'storm'

export type WeatherDef = { name: string; rule: string; w: Partial<Record<PerfKey, number>>; wear: number; color: string; /** Multiplies every +Boost. */ boost?: number }

export const WEATHER = weatherJson as Record<Weather, WeatherDef>
