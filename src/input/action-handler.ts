import { actionLayers } from './action-layers'
import { scope } from './scope'

/**
 * What handles an action where the cursor is: the newest layer inside the front scope. A dialog without its own
 * actions covers the screen's, so none apply.
 */
export const actionHandler = () => {
  const front = scope()
  return actionLayers().findLast((layer) => front?.contains(layer.el))?.fn ?? null
}
