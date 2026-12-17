import { type StepTarget } from '../game/scoring/step-target'

/** Whether a step of the count lands on a given element. */
export type StepMatch = (target: StepTarget) => boolean
