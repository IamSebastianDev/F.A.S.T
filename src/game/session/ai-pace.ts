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
  const chips = d.profile[stat] * weatherFactor(stat, weather, !!CARD[card].weatherproof)
  // Rivals get stronger every weekend along a fixed curve, steep at the end of the season.
  const curve = AI.curve[Math.min(weekend, AI.curve.length) - 1]
  const mult = d.strength * curve
  return Math.round(chips * mult * cardFactor(card, section, { leading, weather }) * (1 - AI.spread / 2 + rng() * AI.spread))
}
