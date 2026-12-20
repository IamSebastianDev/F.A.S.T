import { type Trait } from './trait'

/**
 * A modifier of a part or card. The content gives its name, text and colour, how likely it is against the others,
 * and what it costs: `cost` is times the price of something sold with it, `price` is for tuning a part with it.
 * `traits` act like the part's own; what else an id does is the scoring's business.
 */
export type ModifierDef = {
  id: string
  name: string
  text: string
  /** The same in a few words, printed on the part or card itself. */
  short: string
  color: string
  weight: number
  cost: number
  price?: number
  traits?: Trait[]
}
