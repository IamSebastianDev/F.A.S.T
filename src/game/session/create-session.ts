import { type Stacks } from '../car/stacks'
import { PLAYER_ID } from '../player-id'
import { RULES } from '../rules'
import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'
import { type SessionKind } from './session-kind'
import { type Session } from './session'

export const createSession = (kind: SessionKind, weather: Weather[], sections: SectionType[], rivals: string[], startOrder: string[], refPace: number, stacks: Stacks): Session => {
  const ids = [PLAYER_ID, ...rivals]
  const order = [...startOrder.filter((i) => ids.includes(i)), ...ids.filter((i) => !startOrder.includes(i))]
  const n = order.length
  // Every session starts from a grid: the car ahead has a small head start.
  const entrants = order.map((id, i) => ({ id, total: Math.round((n - 1 - i) * RULES.gridGap * refPace), last: 0, played: null, matched: false, blocked: false }))
  return { kind, laps: weather.length, lap: 1, sec: 0, sections, weather, entrants, condition: 100, streak: 0, improvised: false, overtakes: 0, stacks, refPace }
}
