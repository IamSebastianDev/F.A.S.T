import { derived } from '@grainular/grains'
import { actionLayers } from './action-layers'

/** The hints of the newest actions: a dialog's while it is open, else the screen's. */
export const hintsNow = derived(actionLayers, (layers) => layers.at(-1)?.hints ?? [])
