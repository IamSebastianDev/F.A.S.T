import { type Subject } from './subject'

const KEY: { [K in Subject['kind']]: (s: Extract<Subject, { kind: K }>) => string } = {
  part: (s) => `p:${s.part.uid}`,
  crew: (s) => `c:${s.id}:${s.owned}`,
  card: (s) => `m:${s.idx}:${s.owned}`,
  weather: (s) => `w:${s.weather}`,
  perk: (s) => `k:${s.id}`,
  hidden: (s) => `h:${s.id}`,
}

export const subjectKey = (s: Subject | null): string => (s ? (KEY[s.kind] as (x: Subject) => string)(s) : '')
