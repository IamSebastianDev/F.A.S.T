import { grain } from '@grainular/grains'

/** The kind of controller in use, for the button labels. Guessed from the name the browser reports for it. */
export const padType = grain<'xbox' | 'playstation' | 'nintendo'>('xbox')
