import tracksJson from '../../content/tracks.json'
import { byId } from './by-id'
import { type SectionType } from './sections'
import { type Weather } from './weather'

export type TrackDef = {
  id: string
  name: string
  laps: number
  /** One lap, in order. Each section scores one stat. */
  sections: SectionType[]
  weather: Weather[]
  path: [number, number][]
}

export const TRACKS = tracksJson as unknown as TrackDef[]

export const TRACK = byId(TRACKS)
