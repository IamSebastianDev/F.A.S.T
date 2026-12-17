import { fadeTo } from './fade-to'
import { MAX_GAIN } from './max-gain'
import { music } from './music'

/** Start or resume the current track, if the player has unlocked sound and the music is up. */
export const play = () => {
  if (!music.audio || !music.unlocked || music.level <= 0 || !music.current || document.hidden) return
  void music.audio.play().then(() => fadeTo(music.level * MAX_GAIN)).catch(() => {})
}
