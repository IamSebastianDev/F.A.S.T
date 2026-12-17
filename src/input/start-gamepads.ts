// Polls connected controllers every frame and turns presses into cursor moves and actions.
import { PAD } from './pad'
import { moveCursor } from './move-cursor'
import { pressCursor } from './press-cursor'
import { syncCursor } from './sync-cursor'
import { unlockMusic } from '../fx/unlock-music'
import { back } from './back'
import { detectPadType } from './detect-pad-type'
import { padType } from './pad-type'
import { screenBack } from './screen-back'
import { pause } from './pause'
import { type Dir } from './dir'
import { type PadBtn } from './pad-btn'
import { padConnected } from './pad-connected'
import { usingPad } from './using-pad'
import { gamepad } from './gamepad'
import { padMode } from './pad-mode'
import { syncPadClass } from './sync-pad-class'

type Input = PadBtn | Dir | 'start'

const DIRS: Input[] = ['up', 'down', 'left', 'right']

/** When each held input fires next. */
const held = new Map<Input, number>()

const fire = (input: Input) => {
  padMode(true)
  // A controller button counts as the player doing something, for the music that waits for that.
  unlockMusic()
  if (input === 'start') return pause()
  if (input === 'b') return void (back() || screenBack())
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
    for (const [i, name] of PAD.BUTTONS) if (pad.buttons[i]?.pressed) down.add(name)
    const [ax = 0, ay = 0] = pad.axes
    const horizontal = Math.abs(ax) > PAD.STICK_THRESHOLD && Math.abs(ax) >= Math.abs(ay)
    if (horizontal) down.add(ax < 0 ? 'left' : 'right')
    if (!horizontal && Math.abs(ay) > PAD.STICK_THRESHOLD) down.add(ay < 0 ? 'up' : 'down')
    if (down.size > before) {
      gamepad.activePad = pad.index
      // The labels follow the controller last pressed.
      const type = detectPadType(pad.id)
      if (padType() !== type) padType.set(type)
    }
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
      held.set(input, now + PAD.REPEAT_DELAY_MS)
      fire(input)
    } else if (DIRS.includes(input) && now >= next) {
      held.set(input, now + PAD.REPEAT_MS)
      fire(input)
    }
  }
  if (usingPad()) syncCursor()
}

export const startGamepads = () => {
  requestAnimationFrame(poll)
}
