// What screens, dialogs and tiles tell the controller layer about themselves.
import { mounted } from '@grainular/nord'
import { type Hint } from './hint'
import { type PadLayer } from './pad-layer'
import { padLayers } from './pad-layers'
import { type PadHandler } from './pad-handler-type'

/**
 * Directive for a screen or a dialog panel: register face-button actions and the hints that describe them. They
 * apply while the cursor is inside the element (see padHandler).
 */
export const onPad = (fn: PadHandler, hints: Hint[]) =>
  mounted((el) => {
    const layer: PadLayer = { el, fn, hints }
    padLayers.set([...padLayers(), layer])
    return () => padLayers.set(padLayers().filter((l) => l !== layer))
  })
