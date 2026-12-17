import { derived } from '@grainular/grains'
import { padLayers } from './pad-layers'

/** The hints of the newest face-button actions: a dialog's while it is open, else the screen's. */
export const padHintsNow = derived(padLayers, (layers) => layers.at(-1)?.hints ?? [])
