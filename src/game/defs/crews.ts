import crewJson from '../../content/crew.json'
import { type Trait } from './trait'

type CrewDef = {
  id: string
  name: string
  role: string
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
}

export const CREWS = crewJson as unknown as CrewDef[]
