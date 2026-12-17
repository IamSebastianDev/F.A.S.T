import crewJson from '../../content/crew.json'
import { byId } from './by-id'
import { type Trait } from './traits'

export type CrewDef = {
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

export const CREW = byId(CREWS)
