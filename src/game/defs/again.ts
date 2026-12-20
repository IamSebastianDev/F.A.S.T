import { type Category } from './category'
import { type Rarity } from './rarity'

/** Which parts a crew member makes trigger once more; every field given has to hold. */
export type Again = { bay?: 'first' | 'last'; category?: Category; rarity?: Rarity; lap?: 'final' }
