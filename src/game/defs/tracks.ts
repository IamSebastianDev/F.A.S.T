import tracksJson from '../../content/tracks.json'
import { type TrackDef } from './track-def'

export const TRACKS = tracksJson as unknown as TrackDef[]
