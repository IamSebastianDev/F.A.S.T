// Polls connected controllers every frame and turns presses into cursor moves and actions.
import { BUTTONS, REPEAT_DELAY_MS, REPEAT_MS, STICK_THRESHOLD } from './constants'
import { moveCursor, pressCursor, syncCursor } from './cursor'
import { back, pause } from './pause'
import { padConnected, usingPad, type Dir, type PadBtn } from './registry'

type Input = PadBtn | Dir | 'start'
type Rumbler = Gamepad & { vibrationActuator?: { playEffect?: (type: string, params: object) => Promise<unknown> } }

const DIRS: Input[] = ['up', 'down', 'left', 'right']
/** When each held input fires next. */
const held = new Map<Input, number>()
let activePad = -1

/** Rumble on the controller in use, if it has motors. */
export const rumble = (ms: number, strength = 0.6) => {
  const pad = activePad >= 0 ? (navigator.getGamepads?.()[activePad] as Rumbler | null) : null
  const effect = { duration: Math.min(ms * 2.5 + 30, 400), strongMagnitude: strength, weakMagnitude: Math.min(1, strength + 0.2) }
  void pad?.vibrationActuator?.playEffect?.('dual-rumble', effect)?.catch(() => {})
}

/** Screens leave room at the bottom for the hint strip while it shows. */
const syncPadClass = () => document.documentElement.classList.toggle('pad', usingPad() || padConnected())

export const padMode = (on: boolean) => {
  usingPad.set(on)
  syncPadClass()
}

const fire = (input: Input) => {
  padMode(true)
  if (input === 'start') return pause()
  if (input === 'b') return void back()
  if (DIRS.includes(input)) return moveCursor(input as Dir)
  pressCursor(input as Exclude<PadBtn, 'b'>)
}

/** Everything held down on any controller right now. */
const read = (): Set<Input> => {
  const down = new Set<Input>()
  let present = false
  for (const pad of navigator.getGamepads?.() ?? []) {
    if (!pad) continue
    present = true
    const before = down.size
    for (const [i, name] of BUTTONS) if (pad.buttons[i]?.pressed) down.add(name)
    const [ax = 0, ay = 0] = pad.axes
    const horizontal = Math.abs(ax) > STICK_THRESHOLD && Math.abs(ax) >= Math.abs(ay)
    if (horizontal) down.add(ax < 0 ? 'left' : 'right')
    if (!horizontal && Math.abs(ay) > STICK_THRESHOLD) down.add(ay < 0 ? 'up' : 'down')
    if (down.size > before) activePad = pad.index
  }
  // Browsers report a controller once it has been touched; plugging one out shows here too.
  if (padConnected() !== present) {
    padConnected.set(present)
    syncPadClass()
  }
  return down
}

const poll = (now: number) => {
  requestAnimationFrame(poll)
  const down = read()
  for (const input of [...held.keys()]) if (!down.has(input)) held.delete(input)

  for (const input of down) {
    const next = held.get(input)
    // A fresh press fires at once; a held direction repeats.
    if (next == null) {
      held.set(input, now + REPEAT_DELAY_MS)
      fire(input)
    } else if (DIRS.includes(input) && now >= next) {
      held.set(input, now + REPEAT_MS)
      fire(input)
    }
  }
  if (usingPad()) syncCursor()
}

export const startGamepads = () => {
  requestAnimationFrame(poll)
}
