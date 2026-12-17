import { grain } from '@grainular/grains'
import { type PartInstance } from '../game/car/car'
import { type Weather } from '../game/defs/weather'

/** Something the pointer or the controller cursor can be on. */
export type Subject =
  | { kind: 'part'; part: PartInstance; owned: boolean; shopIdx?: number }
  | { kind: 'crew'; id: string; owned: boolean }
  | { kind: 'card'; id: string; owned: boolean; idx: number }
  | { kind: 'weather'; weather: Weather }
  /** Something not discovered yet: a title and a line that says how to find it. */
  | { kind: 'hidden'; id: string; title: string; text: string }

export const hovered = grain<Subject | null>(null)
/** The element `hovered` describes; set just before it. The tooltip anchors to it. */
export const hoverEl = grain<HTMLElement | null>(null)
export const selected = grain<Subject | null>(null)
/** The element that was tapped to select. */
export const selectEl = grain<HTMLElement | null>(null)

const KEY: { [K in Subject['kind']]: (s: Extract<Subject, { kind: K }>) => string } = {
  part: (s) => `p:${s.part.uid}`,
  crew: (s) => `c:${s.id}:${s.owned}`,
  card: (s) => `m:${s.idx}:${s.owned}`,
  weather: (s) => `w:${s.weather}`,
  hidden: (s) => `h:${s.id}`,
}

export const subjectKey = (s: Subject | null): string => (s ? (KEY[s.kind] as (x: Subject) => string)(s) : '')
