import { type Step } from '../game/scoring/step'

/** One step of the count as it is shown: which step, and whether it reveals a trait for the first time. */
export type Beat = { i: number; step: Step; fresh: boolean }
