import { type Trait } from './trait'
import { type Category } from './category'
import { type Rarity } from './rarity'
import { type Unlock } from './unlock'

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
