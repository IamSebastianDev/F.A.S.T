import { fadeTo } from './fade-to'
import { MAX_GAIN } from './max-gain'
import { music } from './music'
import { play } from './play'

/** Set the music level (0–1). At 0 the music pauses; turning it back up resumes it. */
export const setMusicLevel = (value: number) => {
  music.level = value
  if (!music.audio) return
  if (music.level <= 0) return music.audio.pause()
  if (music.audio.paused) return play()
  fadeTo(music.level * MAX_GAIN)
}
