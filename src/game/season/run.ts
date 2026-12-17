import { type PartInstance } from '../car/car'
import { PLAYER_ID, RULES, SESSIONS, STARTER_DECK } from '../constants'
import { RIVALS } from '../defs/drivers'
import { TRACK, type TrackDef } from '../defs/tracks'
import { type Weather } from '../defs/weather'
import { K } from '../career/profile'
import { type SessionKind } from '../session/session'
import { buildSchedule, type Weekend } from './schedule'
import { rollShop, type Shop } from './shop'
import { newSeed } from '../session/rng'

/** overview → shop → session → results → overview. */
/** `legend` is the end of the ladder: all seven legends beaten. */
export type Stage = 'overview' | 'shop' | 'session' | 'results' | 'over' | 'champion' | 'legend'

export type Summary = {
  kind: SessionKind
  order: string[]
  /** The starting grid, to show places gained. */
  grid?: string[]
  /** Each driver's summed pace, to show the gaps. */
  totals?: Record<string, number>
  pos: number
  lines: { label: string; amount: number }[]
  total: number
  eliminated: string | null
  quit: string[]
  unlocked: string[]
  outcome: 'continue' | 'over' | 'champion' | 'legend'
}

export type Run = {
  weekend: number
  sessionIdx: number
  stage: Stage
  money: number
  parts: PartInstance[]
  crew: string[]
  /** Driving cards. A hand is drawn from these every lap. */
  deck: string[]
  alive: string[]
  schedule: Weekend[]
  shop: Shop
  lastOrder: string[]
  refPace: number
  summary: Summary | null
  /** Seeds every session's card draws, rival picks and pace, so restarting a session replays the same luck. */
  seed: number
  /** The seven legends of the ladder, in round order; set once the player takes them on after the title. */
  legends?: string[]
}

/**
 * What a finished session hands back. `totals` is each driver's summed pace, for the timing sheet; `misses`
 * counts the cards you played that did not fit their section, and `flawlessLaps` the laps without one.
 * `ledAll` is true when you were first after every section.
 */
export type SessionResult = {
  order: string[]
  totals?: Record<string, number>
  condition: number
  avgPace: number
  weather: Weather[]
  misses: number
  flawlessLaps: number
  ledAll: boolean
}

export const kindOf = (run: Run): SessionKind => SESSIONS[run.sessionIdx]

export const trackOf = (run: Run): TrackDef => TRACK[run.schedule[run.weekend - 1].trackId]

export const weatherOf = (run: Run, kind: SessionKind = kindOf(run)): Weather[] => run.schedule[run.weekend - 1].weather[kind]

export const carOf = (run: Run) => ({ parts: run.parts, crew: run.crew, money: run.money })

export const newRun = (): Run => {
  const alive = RIVALS.map((d) => d.id)
  return {
    weekend: 1, sessionIdx: 0, stage: 'overview', money: RULES.startMoney, parts: [], crew: [], deck: [...STARTER_DECK],
    alive, schedule: buildSchedule(), shop: rollShop(1, [], K.isUnlocked), lastOrder: [...alive].reverse().concat(PLAYER_ID),
    refPace: RULES.startPace, summary: null, seed: newSeed(),
  }
}
