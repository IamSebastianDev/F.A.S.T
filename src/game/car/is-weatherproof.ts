import { CARD } from '../defs/card'
import { CREW } from '../defs/crew'
import { PART } from '../defs/part'
import { type Trait } from '../defs/trait'
import { type Car } from './car'

export const isWeatherproof = (car: Car, card: string | null = null): boolean => {
  const proof = (traits: Trait[] = []) => traits.some((t) => t.effect.kind === 'weatherproof')
  return !!(card && CARD[card].weatherproof) || car.crew.some((id) => proof(CREW[id].traits)) || car.parts.some((p) => proof(PART[p.defId].traits))
}
