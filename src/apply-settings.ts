import { setMusicLevel } from './fx/set-music-level'
import { sfx } from './fx/sfx'
import { type Settings } from './settings-type'

/** Hand the settings to the sound, the music and the page. */
export function applySettings(s: Settings) {
  sfx.configure(s.volume / 10, s.haptics)
  setMusicLevel(s.music / 10)
  const root = document.documentElement.classList
  root.toggle('reduce-motion', s.reduceMotion)
  root.toggle('plain-font', s.plainFont)
}
