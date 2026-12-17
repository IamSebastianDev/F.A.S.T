import { type Race } from '../track/race'
import { onTrack } from './on-track'

/** The session is left: stop its timers. */
export const endRace = (race: Race) => {
  race.dispose()
  if (onTrack.race === race) onTrack.race = null
}
