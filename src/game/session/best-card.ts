import { cardSuits } from '../car/card-suits'
import { CARD } from '../defs/card'
import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'
import { cardFactor } from '../scoring/card-factor'

/** The strongest card in hand for a section; used by the balance bot. */
export const bestCard = (hand: string[], section: SectionType, leading: boolean, weather: Weather, perks: string[]): number => {
  let best = 0
  let score = -1
  hand.forEach((c, i) => { const f = cardFactor(c, cardSuits(perks, c, section, weather), { leading, weather }) - CARD[c].wear / 200; if (f > score) { score = f; best = i } })
  return best
}
