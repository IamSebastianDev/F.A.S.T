import partsJson from '../../content/parts.json'
import { byId } from './by-id'
import { type Trait } from './traits'
import { type Weather } from './weather'

export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary'

export type Category = 'Engine' | 'Aero' | 'Tires' | 'Chassis' | 'Brakes' | 'Electronics'

export type Unlock = { hint: string } & (
  | { kind: 'breakdown' }
  | { kind: 'copies'; count: number }
  | { kind: 'money'; amount: number }
  | { kind: 'win'; weather: Weather }
)

export type PartDef = {
  id: string
  name: string
  category: Category
  rarity: Rarity
  cost: number
  traits: Trait[]
  /** Hidden tech: stays out of the market until its condition is met. The hint is shown in the archive. */
  unlock?: Unlock
}

export const PARTS = partsJson as unknown as PartDef[]

export const PART = byId(PARTS)
