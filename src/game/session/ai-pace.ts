import { weatherFactor } from '../car/weather-factor'
import { AI } from '../ai'
import { RULES } from '../rules'
import { WEEKENDS } from '../weekends'
import { CARD } from '../defs/card'
import { cardFits } from '../defs/card-fits'
import { DRIVER } from '../defs/driver'
import { type LegendDef } from '../defs/legend-def'
import { LEGEND } from '../defs/legend'
import { type SectionType } from '../defs/section-type'
import { SECTION } from '../defs/section'
import { type Weather } from '../defs/weather-type'
import { cardFactor } from '../scoring/card-factor'
import { type Rng } from './rng'
import { type SessionKind } from './session-kind'

/** Where in the session a section is, for the styles that care. */
type PaceContext = { kind: SessionKind; lap: number; laps: number; leading: boolean }

/** How much a legend's style lifts (or drags) one section. */
const styleFactor = ({ style }: LegendDef, section: SectionType, weather: Weather, at: PaceContext) => {
  switch (style.kind) {
    case 'weather':
      return weather === style.weather ? style.factor : 1
    case 'section':
      return section === style.section ? style.factor : 1
    case 'lap':
      return at.lap === (style.lap === 'first' ? 1 : at.laps) ? style.factor : 1
    case 'chaser':
      return at.leading ? 1 : style.factor
    case 'quali':
      return at.kind === 'RACE' ? style.race : style.factor
    default:
      return 1
  }
}

/** How far a driver's pace swings from section to section. */
const spreadOf = (id: string) => {
  const style = LEGEND[id]?.style
  if (style?.kind === 'steady') return 0
  if (style?.kind === 'gambler') return style.spread
  return AI.spread
}

export const aiPace = (id: string, weekend: number, section: SectionType, card: string, weather: Weather, at: PaceContext, rng: Rng): number => {
  const d = DRIVER[id]
  const stat = SECTION[section].stat
  const chips = d.profile[stat] * weatherFactor(stat, weather, !!CARD[card].weatherproof)
  // Rivals get stronger every weekend along a fixed curve, steep at the end of the season; legends after it on theirs.
  const legend = LEGEND[id]
  const curve = legend ? RULES.legends.curve[Math.min(weekend - WEEKENDS, RULES.legends.curve.length) - 1] : AI.curve[Math.min(weekend, AI.curve.length) - 1]
  const mult = d.strength * curve * (legend ? styleFactor(legend, section, weather, at) : 1)
  const spread = spreadOf(id)
  return Math.round(chips * mult * cardFactor(card, cardFits(card, section), { leading: at.leading, weather }) * (1 - spread / 2 + rng() * spread))
}
