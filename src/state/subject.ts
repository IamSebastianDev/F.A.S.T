import { type PartInstance } from '../game/car/part-instance'
import { type Weather } from '../game/defs/weather-type'

/** Something the pointer or the controller cursor can be on. */
export type Subject =
  | { kind: 'part'; part: PartInstance; owned: boolean; shopIdx?: number }
  | { kind: 'crew'; id: string; owned: boolean }
  | { kind: 'card'; id: string; owned: boolean; idx: number }
  | { kind: 'weather'; weather: Weather }
  | { kind: 'perk'; id: string }
  /** Something not discovered yet: a title and a line that says how to find it. */
  | { kind: 'hidden'; id: string; title: string; text: string }
