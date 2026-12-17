import { weatherFactor } from '../car/weather-factor'
import { AI } from '../constants'
import { CARD } from '../defs/cards'
import { DRIVER } from '../defs/drivers'
import { SECTION, type SectionType } from '../defs/sections'
import { type Weather } from '../defs/weather'
import { cardFactor } from '../scoring/card-factor'
import { type Rng } from './rng'

export const aiPace = (id: string, weekend: number, section: SectionType, card: string, leading: boolean, weather: Weather, rng: Rng): number => {
  const d = DRIVER[id]
  const stat = SECTION[section].stat
  const chips = d.profile[stat] * (1 + AI.statGrowth * (weekend - 1)) * weatherFactor(stat, weather, !!CARD[card].weatherproof)
  const mult = d.strength * AI.base * AI.growth ** (weekend - 1)
  return Math.round(chips * mult * cardFactor(card, section, { leading, weather }) * (1 - AI.spread / 2 + rng() * AI.spread))
}
