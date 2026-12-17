import { RULES } from '../rules'
import { type TrackDef } from '../defs/track-def'
import { type Weather } from '../defs/weather-type'
import { pick } from '../session/pick'
import { type Rng } from '../session/rng'

/** The weather for each lap of a session: dry by `shop.dryChance`, otherwise one of the track's. */
export const rollWeather = (track: TrackDef, laps: number, rng: Rng): Weather[] => {
  return Array.from({ length: laps }, () => (rng() < RULES.shop.dryChance ? 'dry' : pick(track.weather, rng)))
}
