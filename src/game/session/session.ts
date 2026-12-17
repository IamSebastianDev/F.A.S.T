import { PLAYER_ID, RULES } from '../constants'
import { type SectionType } from '../defs/sections'
import { type Weather } from '../defs/weather'

export type SessionKind = 'Q1' | 'Q2' | 'RACE'

export type Entrant = { id: string; total: number; last: number; played: string | null; matched: boolean; blocked: boolean }

export type Session = {
  kind: SessionKind
  laps: number
  /** next lap to run, 1-based; laps+1 once finished */
  lap: number
  /** next section within the lap, 0-based */
  sec: number
  sections: SectionType[]
  weather: Weather[]
  entrants: Entrant[]
  condition: number
  /** Fitting cards the player has played this lap. */
  streak: number
  /** Typical pace for one section, for spacing cars on screen and on the grid. */
  refPace: number
}

export const orderOf = (s: Session): string[] => [...s.entrants].sort((a, b) => b.total - a.total).map((e) => e.id)

export const sectionsDone = (s: Session) => (s.lap - 1) * s.sections.length + s.sec

export const isOver = (s: Session) => s.lap > s.laps

export const createSession = (kind: SessionKind, weather: Weather[], sections: SectionType[], rivals: string[], startOrder: string[], refPace: number): Session => {
  const ids = [PLAYER_ID, ...rivals]
  const order = [...startOrder.filter((i) => ids.includes(i)), ...ids.filter((i) => !startOrder.includes(i))]
  const n = order.length
  // Every session starts from a grid: the car ahead has a small head start.
  const entrants = order.map((id, i) => ({ id, total: Math.round((n - 1 - i) * RULES.gridGap * refPace), last: 0, played: null, matched: false, blocked: false }))
  return { kind, laps: weather.length, lap: 1, sec: 0, sections, weather, entrants, condition: 100, streak: 0, refPace }
}
