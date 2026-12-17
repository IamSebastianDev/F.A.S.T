import { PARTS } from '../game/defs/parts'

/** Every trait there is to discover. */
export const TRAIT_TOTAL = PARTS.reduce((n, part) => n + part.traits.length, 0)
