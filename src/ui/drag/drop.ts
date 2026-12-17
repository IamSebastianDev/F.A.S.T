import { type Payload } from './payload'
import { zones } from './zones'
import { createDirective } from '@grainular/nord'

/** Drop target. `accepts` decides whether it lights up for the payload in the air. */
export const drop = (accepts: (p: Payload) => boolean, onDrop: (p: Payload) => void) =>
  createDirective<HTMLElement>((el) => {
    zones.set(el, { accepts, drop: onDrop })
    return () => { zones.delete(el) }
  })
