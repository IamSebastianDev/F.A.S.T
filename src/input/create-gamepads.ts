import { detectPadType } from './detect-pad-type'
import { type Control } from './control'
import { type Dir } from './dir'
import { type Emit } from './emit'
import { gamepad } from './gamepad'
import { type Intent } from './intent'
import { PAD } from './pad'
import { PAD_BINDINGS } from './pad-bindings'

type Input = { button: number; intent: Intent; repeats?: boolean }

const MOVES = Object.fromEntries(
  Object.entries(PAD.DIRS).map(([dir, button]) => [dir, { button, intent: { type: 'move', dir }, repeats: true }]),
) as Record<Dir, Input>

const intentOf = (control: Control): Intent => (control === 'back' || control === 'menu' ? { type: control } : { type: 'act', action: control })

const INPUTS: Input[] = [
  ...(Object.keys(PAD_BINDINGS) as Control[]).map((control) => ({ button: PAD.BUTTONS[PAD_BINDINGS[control]], intent: intentOf(control) })),
  ...Object.values(MOVES),
]

/** Where the left stick points, if it is pushed far enough. */
const stick = ({ axes: [x = 0, y = 0] }: Gamepad): Input[] => {
  if (Math.max(Math.abs(x), Math.abs(y)) <= PAD.STICK_THRESHOLD) return []
  if (Math.abs(x) >= Math.abs(y)) return [x < 0 ? MOVES.left : MOVES.right]
  return [y < 0 ? MOVES.up : MOVES.down]
}

/**
 * The controller adapter. A press acts at once and a held direction repeats, like a held key. A gamepad has no events,
 * so this returns a poll to call every frame. Every connected controller works; the one last pressed names the buttons.
 */
export const createGamepads = (emit: Emit) => {
  /** When each held input fires next. */
  const held = new Map<Input, number>()
  let connected = false

  return (now: number) => {
    const pads = (navigator.getGamepads?.() ?? []).filter((pad) => !!pad)
    const down = new Map<Input, Gamepad>()
    for (const pad of pads) for (const input of [...INPUTS.filter(({ button }) => pad.buttons[button]?.pressed), ...stick(pad)]) down.set(input, pad)

    if (connected && !pads.length) emit({ type: 'unplugged' })
    connected = pads.length > 0

    for (const input of [...held.keys()]) if (!down.has(input)) held.delete(input)
    for (const [input, pad] of down) {
      const next = held.get(input)
      if (next != null && (!input.repeats || now < next)) continue
      held.set(input, now + (next == null ? PAD.REPEAT_DELAY_MS : PAD.REPEAT_MS))
      gamepad.activePad = pad.index
      emit({ type: 'press', device: detectPadType(pad.id) })
      emit(input.intent)
    }
  }
}
