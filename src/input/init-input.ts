import { splashShowing } from '../state/splash'
import { act } from './act'
import { bindKeyboard } from './bind-keyboard'
import { bindPointer } from './bind-pointer'
import { createGamepads } from './create-gamepads'
import { cursorTarget } from './cursor-target'
import { setCursorRoot } from './set-cursor-root'
import { syncCursor } from './sync-cursor'
import { usingPad } from './using-pad'

/** Call once with the stage element: every device starts to speak to the game. Returns the cleanup. */
export const initInput = (stage: HTMLElement) => {
  setCursorRoot(stage)
  // The studio splash takes the first key to skip itself.
  const unbindKeys = bindKeyboard(act, { isActive: () => !splashShowing(), canConfirm: () => usingPad() && !!cursorTarget() })
  const unbindPointer = bindPointer(act)

  const pollPads = createGamepads(act)
  let frame = 0
  const poll = (now: number) => {
    frame = requestAnimationFrame(poll)
    pollPads(now)
    if (usingPad()) syncCursor()
  }
  frame = requestAnimationFrame(poll)

  return () => {
    unbindKeys()
    unbindPointer()
    cancelAnimationFrame(frame)
  }
}
