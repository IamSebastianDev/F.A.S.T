// What screens, dialogs and tiles tell the input layer about themselves.
import { mounted } from '@grainular/nord'
import { type ActionLayer } from './action-layer'
import { actionLayers } from './action-layers'
import { type Hint } from './hint'
import { type OnAction } from './on-action-type'

/**
 * Directive for a screen or a dialog panel: register its actions and the hints that describe them. They apply while
 * the cursor is inside the element (see actionHandler).
 */
export const onAction = (fn: OnAction, hints: Hint[]) =>
  mounted((el) => {
    const layer: ActionLayer = { el, fn, hints }
    actionLayers.set([...actionLayers(), layer])
    return () => actionLayers.set(actionLayers().filter((l) => l !== layer))
  })
