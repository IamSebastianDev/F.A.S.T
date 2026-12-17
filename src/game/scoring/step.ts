import { type TraitRef } from '../car/trait-ref'
import { type StepTarget } from './step-target'
import { type Tone } from './tone'

export type Step = {
  target: StepTarget
  label: string
  tone: Tone
  chips: number
  mult: number
  ref?: TraitRef
}
