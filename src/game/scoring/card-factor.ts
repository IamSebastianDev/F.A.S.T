import { MISS_FACTOR } from '../miss-factor'
import { CARD } from '../defs/card'
import { type Weather } from '../defs/weather-type'

/** ×Boost a card is worth on a section it fits, or does not. */
export const cardFactor = (id: string, fits: boolean, o: { leading: boolean; weather: Weather }): number => {
  if (!fits) return MISS_FACTOR
  const c = CARD[id]
  if (o.leading && c.factorLeading != null) return c.factorLeading
  if (o.weather === 'dry' && c.factorDry != null) return c.factorDry
  return c.factor
}
