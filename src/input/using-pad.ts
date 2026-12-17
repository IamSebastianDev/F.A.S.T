import { grain } from '@grainular/grains'

/** True while the cursor is driven by a controller or the arrow keys. */
export const usingPad = grain(false)
