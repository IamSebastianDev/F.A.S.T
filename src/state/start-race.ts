import { type Run } from '../game/season/run'
import { createRace } from '../track/create-race'
import { type Race } from '../track/race'
import { onTrack } from './on-track'

/** Start the session for a run, putting away any that was still running. */
export const startRace = (run: Run): Race => {
  onTrack.race?.dispose()
  onTrack.race = createRace(run)
  return onTrack.race
}
