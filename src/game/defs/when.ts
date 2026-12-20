import { type Category } from './category'
import { type SectionType } from './section-type'
import { type Weather } from './weather-type'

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
  /** The first section of a session. */
  opening?: boolean
  /** In Q1 and Q2. */
  quali?: boolean
  /** Every so many sections, by a crew member's count. */
  every?: number
}
