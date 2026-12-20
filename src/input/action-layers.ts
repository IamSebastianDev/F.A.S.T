import { grain } from '@grainular/grains'
import { type ActionLayer } from './action-layer'

/** Every mounted set of actions, in the order they mounted: a dialog's after its screen's. */
export const actionLayers = grain<ActionLayer[]>([])
