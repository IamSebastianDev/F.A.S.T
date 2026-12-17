import { grain } from '@grainular/grains'

/** Active slot index; null on the title screen. */
export const slot = grain<number | null>(null)
