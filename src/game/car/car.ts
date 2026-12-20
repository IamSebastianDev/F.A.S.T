import { type PartInstance } from './part-instance'
import { type Stacks } from './stacks'

export type Car = { parts: PartInstance[]; crew: string[]; money: number; /** The driver's. */ perks: string[]; stacks: Stacks }
