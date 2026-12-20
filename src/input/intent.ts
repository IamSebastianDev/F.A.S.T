import { type Action } from './action'
import { type Device } from './device'
import { type Dir } from './dir'

/**
 * What a device asks of the game. Every device is an adapter that turns its presses into these, and the game only
 * understands them (see act.ts): a new device needs one adapter and nothing else.
 */
export type Intent =
  /** Anything pressed on a device: it says which one is in use. */
  | { type: 'press'; device: Device }
  /** Move the cursor. */
  | { type: 'move'; dir: Dir }
  /** Do something where the cursor is. */
  | { type: 'act'; action: Action }
  /** Close what is open, or go one screen back. */
  | { type: 'back' }
  /** Close what is open, or open the pause menu. */
  | { type: 'menu' }
  | { type: 'fullscreen' }
  /** The mouse takes over from the cursor. */
  | { type: 'point' }
  /** The last controller was unplugged. */
  | { type: 'unplugged' }
