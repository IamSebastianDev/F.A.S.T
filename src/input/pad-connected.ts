import { grain } from '@grainular/grains'

/** True while a controller is connected: the hints show its buttons instead of the keyboard's. */
export const padConnected = grain(false)
