import { grain } from '@grainular/grains'
import { type Device } from './device'

/** The device in use. Every adapter reports its presses, and the hints name the keys or buttons by it. */
export const inputDevice = grain<Device>('keys')
