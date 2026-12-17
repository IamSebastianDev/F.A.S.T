import { QUALI_LAPS, RULES, WEEKENDS } from '../constants'
import { TRACKS, type TrackDef } from '../defs/tracks'
import { type Weather } from '../defs/weather'
import { pick, type Rng } from '../session/rng'
import { type SessionKind } from '../session/session'

export type Weekend = { trackId: string; weather: Record<SessionKind, Weather[]> }

const rollWeather = (track: TrackDef, laps: number, rng: Rng): Weather[] => {
  return Array.from({ length: laps }, () => (rng() < RULES.shop.dryChance ? 'dry' : pick(track.weather, rng)))
}

/** One weekend per legend, on tracks this season has not raced, in a random order. */
export const ladderSchedule = (used: string[], rng: Rng): Weekend[] => {
  const fresh = TRACKS.filter((t) => !used.includes(t.id)).sort(() => rng() - 0.5)
  return Array.from({ length: RULES.legends.rounds }, (_, i) => {
    const track = fresh[i % fresh.length]
    return { trackId: track.id, weather: { Q1: rollWeather(track, QUALI_LAPS, rng), Q2: rollWeather(track, QUALI_LAPS, rng), RACE: rollWeather(track, track.laps, rng) } }
  })
}

export const buildSchedule = (rng: Rng = Math.random): Weekend[] => {
  const out: Weekend[] = []
  let bag: string[] = []
  for (let i = 0; i < WEEKENDS; i++) {
    if (!bag.length) bag = TRACKS.map((t) => t.id).sort(() => rng() - 0.5).filter((id) => id !== out[out.length - 1]?.trackId)
    const nextId = bag.shift()
    const track = TRACKS.find((t) => t.id === nextId)!
    out.push({
      trackId: track.id,
      weather: { Q1: rollWeather(track, QUALI_LAPS, rng), Q2: rollWeather(track, QUALI_LAPS, rng), RACE: rollWeather(track, track.laps, rng) },
    })
  }
  return out
}
