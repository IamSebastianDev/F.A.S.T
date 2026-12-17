import { grain } from '@grainular/grains'

/** The line on the radio right now. */
export const coachLine = grain<string | null>(null)
