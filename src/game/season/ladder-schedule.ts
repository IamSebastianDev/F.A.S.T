import { QUALI_LAPS } from '../quali-laps'
import { RULES } from '../rules'
import { TRACKS } from '../defs/tracks'
import { shuffle } from '../session/shuffle'
import { type Rng } from '../session/rng'
import { rollWeather } from './roll-weather'
import { type Weekend } from './weekend'

/** One weekend per legend, on tracks this season has not raced, in a random order. */
export const ladderSchedule = (used: string[], rng: Rng): Weekend[] => {
  const fresh = shuffle(TRACKS.filter((t) => !used.includes(t.id)), rng)
  return Array.from({ length: RULES.legends.rounds }, (_, i) => {
    const track = fresh[i % fresh.length]
    return { trackId: track.id, weather: { Q1: rollWeather(track, QUALI_LAPS, rng), Q2: rollWeather(track, QUALI_LAPS, rng), RACE: rollWeather(track, track.laps, rng) } }
  })
}
