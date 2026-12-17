import { type Rarity } from '../defs/rarity'
import { type Weather } from '../defs/weather-type'
import { type SessionKind } from '../session/session-kind'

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
