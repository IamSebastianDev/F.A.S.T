// What screens and tiles tell the controller layer about themselves.
import { mounted } from '@grainular/nord'
import { type Hint } from './hint'
import { hints } from './hints'
import { padHandlerSlot } from './pad-handler-slot'
import { type PadHandler } from './pad-handler-type'

/** Screen directive: register face-button actions and the hints that describe them. */
export const onPad = (fn: PadHandler, list: Hint[]) =>
  mounted(() => {
    padHandlerSlot.handler = fn
    hints.set(list)
    return () => {
      if (padHandlerSlot.handler !== fn) return
      padHandlerSlot.handler = null
      hints.set([])
    }
  })
