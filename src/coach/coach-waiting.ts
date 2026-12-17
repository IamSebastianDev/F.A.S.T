import { coachLine } from './coach-line'

/** Gus is on the radio, so game keys should leave the screen alone. */
export const coachWaiting = () => !!coachLine()
