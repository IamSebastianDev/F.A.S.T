import { fadeTo } from './fade-to'
import { music } from './music'
import { play } from './play'
import { playlist } from './playlist'
import { type Scene } from './scene'

const trackFor = (s: Scene) => playlist.find((t) => t.scenes.includes(s)) ?? null

/** Switch to the track for the current scene, fading the old one out first. */
export const follow = () => {
  const next = trackFor(music.scene)
  if (!music.audio || next === music.current) return
  const swap = () => {
    music.current = next
    if (!music.audio || !next) return
    music.audio.src = `${import.meta.env.BASE_URL}${next.file}`
    play()
  }
  if (!music.current || music.audio.paused) return swap()
  fadeTo(0, swap)
}
