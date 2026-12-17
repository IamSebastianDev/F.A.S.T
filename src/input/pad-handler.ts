import { padLayers } from './pad-layers'
import { scope } from './scope'

/**
 * The face-button actions where the cursor is: the newest layer inside the front scope. A dialog without its own
 * actions covers the screen's, so none apply.
 */
export const padHandler = () => {
  const front = scope()
  return padLayers().findLast((layer) => front?.contains(layer.el))?.fn ?? null
}
