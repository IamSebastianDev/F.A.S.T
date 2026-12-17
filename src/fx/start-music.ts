import { follow } from './follow'
import { music } from './music'
import { play } from './play'
import { playlist } from './playlist'
import { unlockMusic } from './unlock-music'

/**
 * Call once. Music tries to start straight away, which the desktop app allows. A browser may refuse until the
 * player does something: then the first click, key or controller button starts it (see unlockMusic). It rests
 * while the window is hidden.
 */
export const startMusic = () => {
  if (!playlist.length || music.audio) return
  music.audio = new Audio()
  music.audio.volume = 0
  music.audio.loop = true
  music.audio.preload = 'auto'
  follow()

  music.unlocked = true
  play()
  window.addEventListener('pointerdown', unlockMusic)
  window.addEventListener('keydown', unlockMusic)

  document.addEventListener('visibilitychange', () => {
    if (!music.audio || music.level <= 0) return
    if (document.hidden) return music.audio.pause()
    play()
  })
}
