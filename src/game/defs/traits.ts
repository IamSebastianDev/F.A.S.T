import { type Category } from './parts'
import { type SectionType } from './sections'
import { type StatKey } from './stats'
import { type Weather } from './weather'

export type When = {
  weather?: Weather[]
  lap?: 'first' | 'final' | 'odd' | 'late'
  pos?: 'lead' | 'chase' | 'last'
  state?: 'damaged' | 'healthy'
  /** Where the part is bolted. */
  bay?: 'first' | 'last'
  /** Category of the part in the bay directly before this one. */
  after?: Category
  /** The kind of track section being driven. */
  section?: SectionType[]
  /** Whether the driving card you played fits the section. */
  match?: boolean
}

/** What a trait counts. `kind` is parts of the same category as the part itself, including it. */
export type Per = 'engine' | 'part' | 'defect' | 'dupe' | 'money5' | 'before' | 'after' | 'streak' | 'kind'

export type Effect =
  | { kind: 'stat'; stat: StatKey; amount: number }
  | { kind: 'mult'; amount: number }
  | { kind: 'xmult'; amount: number }
  | { kind: 'money'; amount: number }
  | { kind: 'wear'; amount: number }
  | { kind: 'weatherproof' }
  /** Multiplies the +Boost of the part in the next bay. */
  | { kind: 'amp'; amount: number }

export type Trait = {
  effect: Effect
  when?: When
  per?: Per
  cap?: number
}
