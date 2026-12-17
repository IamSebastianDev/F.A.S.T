import { MISS_FACTOR } from '../constants'
import { CARD, cardFits } from '../defs/cards'
import { type SectionType } from '../defs/sections'
import { type Weather } from '../defs/weather'

/** ×Boost a card is worth on a section. */
export const cardFactor = (id: string, section: SectionType, o: { leading: boolean; weather: Weather }): number => {
  if (!cardFits(id, section)) return MISS_FACTOR
  const c = CARD[id]
  if (o.leading && c.factorLeading != null) return c.factorLeading
  if (o.weather === 'dry' && c.factorDry != null) return c.factorDry
  return c.factor
}
