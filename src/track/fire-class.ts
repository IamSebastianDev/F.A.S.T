import { type Grain } from '@grainular/grains'
import { pick } from '../ui/pick'
import { type Beat } from './beat'
import { type StepMatch } from './step-match'
import './firing.css'

/** Classes for an element while the count is on it. The alternating number restarts the animation on back-to-back steps. */
export const fireClass = (beat: Grain<Beat | null>, match: StepMatch) =>
  pick(beat, (b) => (b && match(b.step.target) ? `fire fire-${b.step.tone} fire-${b.i % 2}` : ''))
