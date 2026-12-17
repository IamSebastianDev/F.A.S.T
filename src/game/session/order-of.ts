import { type Session } from './session'

export const orderOf = (s: Session): string[] => [...s.entrants].sort((a, b) => b.total - a.total).map((e) => e.id)
