// Which achievements a moment in the game earns. Pure: the facts come in, the matching ids go out.
import { ACHIEVEMENTS, type AchievementDef, type AchievementWhen } from '../defs/achievements'
import { type Rarity } from '../defs/parts'
import { type Weather } from '../defs/weather'
import { type SessionKind } from '../session/session'

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'legendary']

/** Everything an achievement may ask about, by the moment it is checked at. */
export type Facts =
  | {
      on: 'session'
      session: SessionKind
      /** 1 for first. */
      place: number
      flawless: boolean
      ledAll: boolean
      fromLast: boolean
      /** Gap to second place as a share of your pace; Infinity when you did not win. */
      margin: number
      weather: Weather[]
      condition: number
      /** Category of each fitted part. */
      categories: string[]
    }
  | { on: 'section'; boost: number; pace: number }
  /** A legend beaten in a race: how many so far this run, and whether it was in the weather they love. */
  | { on: 'legend'; beaten: number; ownWeather: boolean }
  | { on: 'weekend'; weekend: number }
  | { on: 'weekend-flawless'; sessions: number }
  | { on: 'season'; outcome: 'champion' | 'over'; streak: number; rarities: Rarity[]; money: number; slowestSpeed: number }
  | { on: 'car'; parts: number; deck: number }
  | { on: 'traits'; known: number; total: number }
  | { on: 'tracks'; raced: number; total: number }
  | { on: 'seen'; seen: number; total: number }

/** Every field the condition gives has to hold for these facts. */
const holds = (w: AchievementWhen, f: Facts): boolean => {
  if (w.on !== f.on) return false
  switch (w.on) {
    case 'session': {
      const s = f as Extract<Facts, { on: 'session' }>
      const oneCategory = (n: number) => s.categories.length >= n && new Set(s.categories).size === 1
      return (
        (w.session == null || w.session === s.session) &&
        (w.placeAtMost == null || s.place <= w.placeAtMost) &&
        (w.flawless == null || s.flawless === w.flawless) &&
        (w.ledAll == null || s.ledAll === w.ledAll) &&
        (w.fromLast == null || s.fromLast === w.fromLast) &&
        (w.marginBelow == null || s.margin < w.marginBelow) &&
        (w.weather == null || s.weather.includes(w.weather)) &&
        (w.conditionBelow == null || s.condition < w.conditionBelow) &&
        (w.oneCategory == null || oneCategory(w.oneCategory))
      )
    }
    case 'section': {
      const s = f as Extract<Facts, { on: 'section' }>
      return (w.boostAtLeast == null || s.boost >= w.boostAtLeast) && (w.paceAtLeast == null || s.pace >= w.paceAtLeast)
    }
    case 'legend': {
      const s = f as Extract<Facts, { on: 'legend' }>
      return (w.beatenAtLeast == null || s.beaten >= w.beatenAtLeast) && (w.ownWeather == null || s.ownWeather === w.ownWeather)
    }
    case 'weekend':
      return (f as Extract<Facts, { on: 'weekend' }>).weekend >= w.reach
    case 'weekend-flawless':
      return (f as Extract<Facts, { on: 'weekend-flawless' }>).sessions >= w.sessions
    case 'season': {
      const s = f as Extract<Facts, { on: 'season' }>
      const top = Math.max(-1, ...s.rarities.map((r) => RARITY_ORDER.indexOf(r)))
      return (
        (w.outcome == null || s.outcome === w.outcome) &&
        (w.streak == null || s.streak >= w.streak) &&
        (w.rarityAtMost == null || top <= RARITY_ORDER.indexOf(w.rarityAtMost)) &&
        (w.moneyAtLeast == null || s.money >= w.moneyAtLeast) &&
        (w.allAtSpeed == null || s.slowestSpeed >= w.allAtSpeed)
      )
    }
    case 'car': {
      const s = f as Extract<Facts, { on: 'car' }>
      return (w.partsAtLeast == null || s.parts >= w.partsAtLeast) && (w.deckAtLeast == null || s.deck >= w.deckAtLeast)
    }
    case 'traits': {
      const s = f as Extract<Facts, { on: 'traits' }>
      return (w.atLeast == null || s.known >= w.atLeast) && (!w.all || s.known >= s.total)
    }
    case 'tracks': {
      const s = f as Extract<Facts, { on: 'tracks' }>
      return !w.all || s.raced >= s.total
    }
    case 'seen': {
      const s = f as Extract<Facts, { on: 'seen' }>
      return !w.allParts || s.seen >= s.total
    }
  }
}

/** The achievements these facts earn that are not earned yet. */
export const earnedBy = (facts: Facts, already: (id: string) => boolean): AchievementDef[] =>
  ACHIEVEMENTS.filter((a) => !already(a.id) && holds(a.when, facts))
