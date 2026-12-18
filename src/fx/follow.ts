import { fadeTo } from './fade-to'
import { music } from './music'
import { play } from './play'
import { playlist } from './playlist'
import { type Scene } from './scene'
import { trackUrl } from './track-url'

const trackFor = (s: Scene) => playlist.find((t) => t.scenes.includes(s)) ?? null

const start = (url: string) => {
  if (!music.audio) return
  music.audio.src = url
  play()
}

/** Switch to the track for the current scene, fading the old one out first. */
export const follow = () => {
  const next = trackFor(music.scene)
  if (!music.audio || next === music.current) return
  const swap = () => {
    music.current = next
    if (!music.audio || !next) return
    const url = trackUrl(next.file)
    if (typeof url === 'string') return start(url)
    // Read first: by then the scene may have moved on to another track.
    url.then((ready) => {
      if (music.current === next) start(ready)
    }, () => {})
  }
  if (!music.current || music.audio.paused) return swap()
  fadeTo(0, swap)
}
