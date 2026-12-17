import { QUALI_LAPS } from '../quali-laps'
import { WEEKENDS } from '../weekends'
import { TRACKS } from '../defs/tracks'
import { shuffle } from '../session/shuffle'
import { type Rng } from '../session/rng'
import { rollWeather } from './roll-weather'
import { type Weekend } from './weekend'

export const buildSchedule = (rng: Rng = Math.random): Weekend[] => {
  const out: Weekend[] = []
  let bag: string[] = []
  for (let i = 0; i < WEEKENDS; i++) {
    if (!bag.length) bag = shuffle(TRACKS.map((t) => t.id), rng).filter((id) => id !== out[out.length - 1]?.trackId)
    const nextId = bag.shift()
    const track = TRACKS.find((t) => t.id === nextId)!
    out.push({
      trackId: track.id,
      weather: { Q1: rollWeather(track, QUALI_LAPS, rng), Q2: rollWeather(track, QUALI_LAPS, rng), RACE: rollWeather(track, track.laps, rng) },
    })
  }
  return out
}
