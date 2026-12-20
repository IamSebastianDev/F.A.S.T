import { type Emit } from './emit'

/** Pointer movement smaller than this is jitter, not the player reaching for the mouse. */
const POINTER_JITTER = 3

/** The mouse adapter: it takes over from the cursor as soon as it is really used. Clicks and drags are the screens' own. Returns the cleanup. */
export const bindPointer = (emit: Emit) => {
  const move = (e: PointerEvent) => {
    if (Math.abs(e.movementX) + Math.abs(e.movementY) >= POINTER_JITTER) emit({ type: 'point' })
  }
  const down = () => {
    emit({ type: 'press', device: 'keys' })
    emit({ type: 'point' })
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerdown', down)
  return () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', down)
  }
}
