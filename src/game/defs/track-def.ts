import { type SectionType } from './section-type'
import { type Weather } from './weather-type'

export type TrackDef = {
  id: string
  name: string
  laps: number
  /** One lap, in order. Each section scores one stat. */
  sections: SectionType[]
  weather: Weather[]
  path: [number, number][]
}
