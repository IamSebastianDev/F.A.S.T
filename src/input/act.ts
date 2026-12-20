import { unlockMusic } from '../fx/unlock-music'
import { toggleFullscreen } from '../shell/toggle-fullscreen'
import { back } from './back'
import { clearCursor } from './clear-cursor'
import { doAction } from './do-action'
import { type Intent } from './intent'
import { moveCursor } from './move-cursor'
import { padMode } from './pad-mode'
import { pause } from './pause'
import { screenBack } from './screen-back'
import { useDevice } from './use-device'
import { usingPad } from './using-pad'

type Of<T extends Intent['type']> = Extract<Intent, { type: T }>

const ACT: { [T in Intent['type']]: (intent: Of<T>) => unknown } = {
  press: ({ device }) => {
    useDevice(device)
    if (device === 'keys') return
    padMode(true)
    // A controller button counts as the player doing something, for the music that waits for that.
    unlockMusic()
  },
  move: ({ dir }) => {
    padMode(true)
    moveCursor(dir)
  },
  act: ({ action }) => doAction(action),
  back: () => back() || screenBack(),
  menu: pause,
  fullscreen: toggleFullscreen,
  point: () => {
    if (!usingPad()) return
    padMode(false)
    clearCursor()
  },
  unplugged: () => useDevice('keys'),
}

/** Where the intents of every device act on the game. */
export const act = (intent: Intent) => void (ACT[intent.type] as (intent: Intent) => unknown)(intent)
