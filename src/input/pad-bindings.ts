import { type Control } from './control'
import { type PadButton } from './pad-button'

/** The controller button for each control. The adapter reads them by this, and the hints name them by it. */
export const PAD_BINDINGS: Record<Control, PadButton> = {
  confirm: 'bottom',
  back: 'right',
  remove: 'left',
  special: 'top',
  previous: 'leftBumper',
  next: 'rightBumper',
  menu: 'start',
}
