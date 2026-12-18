import { fadeTo } from './fade-to'
import { MAX_GAIN } from './max-gain'
import { music } from './music'

/**
 * Start or resume the current track, if sound is unlocked and the music is up. When the browser refuses because
 * nobody has clicked, pressed or tapped yet, sound goes back to waiting for that.
 */
export const play = () => {
  if (!music.audio || !music.unlocked || music.level <= 0 || !music.current || !music.audio.src || document.hidden) return
  void music.audio
    .play()
    .then(() => fadeTo(music.level * MAX_GAIN))
    .catch(() => {
      music.unlocked = false
    })
}
