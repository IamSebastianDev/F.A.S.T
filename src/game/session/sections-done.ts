import { type Session } from './session'

export const sectionsDone = (s: Session) => (s.lap - 1) * s.sections.length + s.sec
