import achievementsJson from '../../content/achievements.json'
import { type SessionKind } from '../session/session'
import { type Rarity } from './parts'
import { type Weather } from './weather'

/** What has to happen, by the moment it is checked at. Every field given must hold. */
export type AchievementWhen =
  | {
      on: 'session'
      /** Only this kind of session. */
      session?: SessionKind
      placeAtMost?: number
      flawless?: boolean
      ledAll?: boolean
      /** You started from the back of the grid. */
      fromLast?: boolean
      /** The gap to second place, as a share of your pace. */
      marginBelow?: number
      weather?: Weather
      conditionBelow?: number
      /** At least this many parts fitted, all of one category. */
      oneCategory?: number
    }
  | { on: 'section'; boostAtLeast?: number; paceAtLeast?: number }
  | { on: 'legend'; beatenAtLeast?: number; ownWeather?: boolean }
  | { on: 'weekend'; reach: number }
  | { on: 'weekend-flawless'; sessions: number }
  | { on: 'season'; outcome?: 'champion'; streak?: number; rarityAtMost?: Rarity; moneyAtLeast?: number; allAtSpeed?: number }
  | { on: 'car'; partsAtLeast?: number; deckAtLeast?: number }
  | { on: 'traits'; atLeast?: number; all?: boolean }
  | { on: 'tracks'; all: boolean }
  | { on: 'seen'; allParts: boolean }

export type AchievementDef = {
  id: string
  name: string
  text: string
  /** Hidden ones show as a question mark until earned. */
  hidden?: boolean
  when: AchievementWhen
}

export const ACHIEVEMENTS = achievementsJson as unknown as AchievementDef[]
