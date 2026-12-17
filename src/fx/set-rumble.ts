import { haptics } from './haptics'

/** Controllers get the same haptic cues as phones. */
export const setRumble = (fn: (ms: number) => void) => { haptics.rumble = fn }
