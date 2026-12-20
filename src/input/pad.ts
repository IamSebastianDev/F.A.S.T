import { type Dir } from './dir'
import { type PadButton } from './pad-button'

/** How a controller is read. Buttons are indices in the standard mapping. */
export const PAD = {
  /** A held direction repeats after this long, then at this rate. */
  REPEAT_DELAY_MS: 340,
  REPEAT_MS: 110,
  /** How far a stick has to be pushed to count as a direction. */
  STICK_THRESHOLD: 0.55,
  BUTTONS: { bottom: 0, right: 1, left: 2, top: 3, leftBumper: 4, rightBumper: 5, start: 9 } satisfies Record<PadButton, number>,
  DIRS: { up: 12, down: 13, left: 14, right: 15 } satisfies Record<Dir, number>,
}
