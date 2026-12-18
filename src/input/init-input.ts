import { toggleFullscreen } from '../shell/toggle-fullscreen'
import { splashShowing } from '../state/splash'
import { ARROW_KEYS } from './arrow-keys'
import { clearCursor } from './clear-cursor'
import { cursorTarget } from './cursor-target'
import { moveCursor } from './move-cursor'
import { pressCursor } from './press-cursor'
import { setCursorRoot } from './set-cursor-root'
import { padMode } from './pad-mode'
import { startGamepads } from './start-gamepads'
import { pause } from './pause'
import { usingPad } from './using-pad'

/** Pointer movement smaller than this is jitter, not the player reaching for the mouse. */
const POINTER_JITTER = 3

/** Call once with the stage element. Returns the cleanup. */
export const initInput = (stage: HTMLElement) => {
  setCursorRoot(stage)

  const key = (e: KeyboardEvent) => {
    // The studio splash takes the first key to skip itself.
    if (splashShowing()) return
    // Esc belongs to the game: claimed here, it no longer reaches the window, which would leave fullscreen.
    if (e.code === 'Escape') {
      e.preventDefault()
      return pause()
    }
    if (e.code === 'F11' || (e.code === 'KeyF' && e.ctrlKey && e.metaKey)) {
      e.preventDefault()
      return toggleFullscreen()
    }
    // Typing in a text field: the arrows move its caret and Enter stays with it.
    if (e.target instanceof HTMLInputElement) return
    // Enter held down is one press: its repeats must not run through dialogs.
    if (e.code === 'Enter' && e.repeat) {
      e.preventDefault()
      return e.stopImmediatePropagation()
    }
    const dir = ARROW_KEYS[e.code as keyof typeof ARROW_KEYS]
    if (dir) {
      e.preventDefault()
      padMode(true)
      moveCursor(dir)
      return
    }
    // Enter acts on the cursor; Space stays the "next" key.
    if (e.code !== 'Enter' || !usingPad() || !cursorTarget()) return
    e.preventDefault()
    e.stopImmediatePropagation()
    pressCursor('a')
  }

  // The mouse takes over from the controller as soon as it is really used.
  const pointer = (e: PointerEvent) => {
    const jitter = e.type === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < POINTER_JITTER
    if (!usingPad() || jitter) return
    padMode(false)
    clearCursor()
  }

  window.addEventListener('keydown', key, true)
  window.addEventListener('pointermove', pointer)
  window.addEventListener('pointerdown', pointer)
  startGamepads()

  return () => {
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('pointermove', pointer)
    window.removeEventListener('pointerdown', pointer)
  }
}
