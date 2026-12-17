import { grain } from '@grainular/grains'
import { type PadLayer } from './pad-layer'

/** Every mounted set of face-button actions, in the order they mounted: a dialog's after its screen's. */
export const padLayers = grain<PadLayer[]>([])
