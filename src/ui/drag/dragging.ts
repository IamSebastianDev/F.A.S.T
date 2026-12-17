import { type Payload } from './payload'
import { grain } from '@grainular/grains'

/** What is in the air right now (null when nothing is). */
export const dragging = grain<Payload | null>(null)
