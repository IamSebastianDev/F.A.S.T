import { CARD } from '../defs/cards'
import { CREW } from '../defs/crew'
import { PART } from '../defs/parts'
import { type PerfKey } from '../defs/stats'
import { type Trait } from '../defs/traits'
import { WEATHER, type Weather } from '../defs/weather'
import { type Car } from './car'

export const isWeatherproof = (car: Car, card: string | null = null): boolean => {
  const proof = (traits: Trait[] = []) => traits.some((t) => t.effect.kind === 'weatherproof')
  return !!(card && CARD[card].weatherproof) || car.crew.some((id) => proof(CREW[id].traits)) || car.parts.some((p) => proof(PART[p.defId].traits))
}

/** How much a stat counts in this weather. */
export const weatherFactor = (stat: PerfKey, weather: Weather, proof: boolean): number => {
  const f = WEATHER[weather].w[stat] ?? 1
  return proof && f < 1 ? 1 : f
}
