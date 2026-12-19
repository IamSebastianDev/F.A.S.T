import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'

export type LapCtx = {
  weather: Weather
  lap: number
  laps: number
  section: SectionType
  /** Sections per lap; per-lap wear is spread across them. */
  perLap: number
  pos: number
  field: number
  condition: number
  /** The driving card played on this section. */
  card: string
  /** Fitting cards already played this lap. */
  streak: number
  /** 0 for the first section of the lap. */
  sec: number
  quali: boolean
  /** Whether a wrong card has already been made to fit this lap. */
  improvised: boolean
}
