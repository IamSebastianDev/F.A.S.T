import { type Step } from './step'

export type Score = {
  steps: Step[]
  chips: number
  mult: number
  pace: number
  wear: number
  match: boolean
  conditionBefore: number
  conditionAfter: number
  reliability: number
}
