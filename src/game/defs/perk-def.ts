import { type Trait } from './trait'
import { type Weather } from './weather-type'

/** Something the driver has picked up: it changes how you drive for the rest of the season. */
export type PerkDef = {
  id: string
  name: string
  text: string
  icon: string
  color: string
  /** Scored after the crew, with the same rules as part traits. */
  traits?: Trait[]
  /** The first wrong card each lap counts as fitting. */
  improvise?: boolean
  /** Weather in which every card fits. */
  fitsIn?: Weather[]
  /** How much of a card's own wear is left. */
  cardWear?: number
  /** A Damaged car keeps its Boost. */
  steady?: boolean
  /** The weather does not add wear. */
  calmWear?: boolean
  /** Condition restored after every lap. */
  lapRepair?: number
  /** Race points an overtake is worth, times the usual. */
  overtakePoints?: number
  /** The first upgrade to break each weekend keeps its level. */
  wrench?: boolean
  /** Parts sell for what they cost. */
  fullPrice?: boolean
}
