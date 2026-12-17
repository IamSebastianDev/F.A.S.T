import { type TraitRef } from '../game/car/trait-ref'

/** Is this trait visible to the player right now? */
export type Known = (ref: TraitRef) => boolean
