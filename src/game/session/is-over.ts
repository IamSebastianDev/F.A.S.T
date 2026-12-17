import { type Session } from './session'

export const isOver = (s: Session) => s.lap > s.laps
