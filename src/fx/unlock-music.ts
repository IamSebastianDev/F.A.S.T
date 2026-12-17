import { music } from './music'
import { play } from './play'

/**
 * The player did something: a click, a key, a controller button. Where sound was waiting for that, it starts now.
 * Browsers decide what counts; the desktop app plays without waiting at all.
 */
export const unlockMusic = () => {
  if (music.unlocked) return
  music.unlocked = true
  play()
}
