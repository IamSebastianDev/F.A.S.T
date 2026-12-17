import { type Run } from '../game/season/run'
import { createRace, type Race } from '../track/race'

/** The session on track, while one is running. */
let current: Race | null = null

/** Start the session for a run, putting away any that was still running. */
export const startRace = (run: Run): Race => {
  current?.dispose()
  current = createRace(run)
  return current
}

/** The session is left: stop its timers. */
export const endRace = (race: Race) => {
  race.dispose()
  if (current === race) current = null
}

export const currentRace = () => current
