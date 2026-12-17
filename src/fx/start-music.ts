import { follow } from './follow'
import { music } from './music'
import { play } from './play'
import { playlist } from './playlist'

/** Call once. Music starts with the first click or key press, and rests while the window is hidden. */
export const startMusic = () => {
  if (!playlist.length || music.audio) return
  music.audio = new Audio()
  music.audio.volume = 0
  music.audio.loop = true
  music.audio.preload = 'auto'
  follow()

  const unlock = () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    music.unlocked = true
    play()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)

  document.addEventListener('visibilitychange', () => {
    if (!music.audio || music.level <= 0) return
    if (document.hidden) return music.audio.pause()
    play()
  })
}
