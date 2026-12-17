import { type Weather } from '../defs/weather-type'
import { type SessionKind } from '../session/session-kind'

export type Weekend = { trackId: string; weather: Record<SessionKind, Weather[]> }
