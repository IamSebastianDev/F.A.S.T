import { MISS_FACTOR } from '../miss-factor'
import { cardFits } from '../defs/card-fits'
import { CARD } from '../defs/card'
import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'

/** ×Boost a card is worth on a section. */
export const cardFactor = (id: string, section: SectionType, o: { leading: boolean; weather: Weather }): number => {
  if (!cardFits(id, section)) return MISS_FACTOR
  const c = CARD[id]
  if (o.leading && c.factorLeading != null) return c.factorLeading
  if (o.weather === 'dry' && c.factorDry != null) return c.factorDry
  return c.factor
}
