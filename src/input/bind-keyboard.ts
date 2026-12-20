import { type Dir } from './dir'
import { type Emit } from './emit'
import { type Intent } from './intent'

const ARROWS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

type Asks = {
  /** Whether the keys are the game's right now. */
  isActive: () => boolean
  /** Whether Enter has something to act on; otherwise it is left to the screen. */
  canConfirm: () => boolean
}

/**
 * The keyboard adapter: the arrows move, Enter acts on the cursor, Esc is the menu. Space stays the "next" key of the
 * screens. Listens in the capture phase, before any screen does. Returns the cleanup.
 */
export const bindKeyboard = (emit: Emit, { isActive, canConfirm }: Asks) => {
  const intentOf = (e: KeyboardEvent): Intent | null => {
    // Esc belongs to the game: claimed here, it no longer reaches the window, which would leave fullscreen.
    if (e.code === 'Escape') return { type: 'menu' }
    if (e.code === 'F11' || (e.code === 'KeyF' && e.ctrlKey && e.metaKey)) return { type: 'fullscreen' }
    // Typing in a text field: the arrows move its caret and Enter stays with it.
    if (e.target instanceof HTMLInputElement) return null
    if (ARROWS[e.code]) return { type: 'move', dir: ARROWS[e.code] }
    return e.code === 'Enter' && canConfirm() ? { type: 'act', action: 'confirm' } : null
  }

  const key = (e: KeyboardEvent) => {
    if (!isActive()) return
    emit({ type: 'press', device: 'keys' })
    // Enter held down is one press: its repeats must not run through dialogs.
    const repeated = e.code === 'Enter' && e.repeat && !(e.target instanceof HTMLInputElement)
    const intent = repeated ? null : intentOf(e)
    if (!intent && !repeated) return
    e.preventDefault()
    if (e.code === 'Enter') e.stopImmediatePropagation()
    if (intent) emit(intent)
  }

  window.addEventListener('keydown', key, true)
  return () => window.removeEventListener('keydown', key, true)
}
