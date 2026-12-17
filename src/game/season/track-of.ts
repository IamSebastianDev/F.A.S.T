import { type TrackDef } from '../defs/track-def'
import { TRACK } from '../defs/track'
import { type Run } from './run'

export const trackOf = (run: Run): TrackDef => TRACK[run.schedule[run.weekend - 1].trackId]
