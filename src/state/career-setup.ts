import { grain } from '@grainular/grains'

/** The empty slot a new career is being set up for, while its dialog is open. */
export const careerSetup = grain<number | null>(null)
