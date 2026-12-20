import { type Again } from './again'
import { type Rarity } from './rarity'
import { type Stack } from './stack'
import { type Trait } from './trait'

export type CrewDef = {
  id: string
  name: string
  role: string
  rarity: Rarity
  cost: number
  salary: number
  text: string
  hue: string
  /** Scored after the bays, with the same rules as part traits. */
  traits?: Trait[]
  /** Shows every trait and defect on owned and market parts. */
  reveal?: boolean
  partSlots?: number
  handSize?: number
  /** Condition restored after every section. */
  repair?: number
  /** Cash every session. */
  income?: number
  interestCap?: number
  /** Parts that trigger once more. */
  again?: Again
  /** A count that grows over the season, for traits `per` stack. */
  stack?: Stack
  /** Stands in for the other crew member. */
  copies?: boolean
}
