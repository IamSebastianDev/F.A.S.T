import { usingPad } from './using-pad'
import { syncPadClass } from './sync-pad-class'

export const padMode = (on: boolean) => {
  usingPad.set(on)
  syncPadClass()
}
