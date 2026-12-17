// Background music. Each track in content/music.json plays in certain scenes (menu, garage, race);
// when the scene changes to one with a different track, the music crossfades to it.
// Browsers only play sound after the player has done something, so it starts on the first click or key.
import tracks from '../content/music.json'

export type Scene = 'menu' | 'garage' | 'race'
type Track = { id: string; title: string; file: string; scenes: Scene[] }

/** How long the music takes to come in, go out, or settle on a new volume. */
const FADE_MS = 1200
/** Music sits under the sound effects at full volume. */
const MAX_GAIN = 0.55

const playlist = tracks as Track[]
let audio: HTMLAudioElement | null = null
let current: Track | null = null
let scene: Scene = 'menu'
let level = 0.6
let unlocked = false
let fade = 0

/** How often the volume moves while fading. */
const FADE_TICK_MS = 30

/**
 * Ease the volume to `target` (0–1), then call `done`. Runs on a timer rather than animation frames,
 * which stop in a background window and would leave a track switch hanging.
 */
const fadeTo = (target: number, done: () => void = () => {}) => {
  clearInterval(fade)
  const el = audio
  if (!el) return done()
  const from = el.volume
  const began = performance.now()
  fade = window.setInterval(() => {
    const f = Math.min(1, (performance.now() - began) / FADE_MS)
    el.volume = from + (target - from) * f
    if (f < 1) return
    clearInterval(fade)
    done()
  }, FADE_TICK_MS)
}

const trackFor = (s: Scene) => playlist.find((t) => t.scenes.includes(s)) ?? null

const play = () => {
  if (!audio || !unlocked || level <= 0 || !current || document.hidden) return
  void audio.play().then(() => fadeTo(level * MAX_GAIN)).catch(() => {})
}

/** Switch to the track for the current scene, fading the old one out first. */
const follow = () => {
  const next = trackFor(scene)
  if (!audio || next === current) return
  const swap = () => {
    current = next
    if (!audio || !next) return
    audio.src = `${import.meta.env.BASE_URL}${next.file}`
    play()
  }
  if (!current || audio.paused) return swap()
  fadeTo(0, swap)
}

/** Tell the music where the player is. */
export const setMusicScene = (next: Scene) => {
  scene = next
  follow()
}

/** Set the music level (0–1). At 0 the music pauses; turning it back up resumes it. */
export const setMusicLevel = (value: number) => {
  level = value
  if (!audio) return
  if (level <= 0) return audio.pause()
  if (audio.paused) return play()
  fadeTo(level * MAX_GAIN)
}

/** The title of what is playing, for the settings. */
export const nowPlaying = () => current?.title ?? ''

/** Call once. Music starts with the first click or key press, and rests while the window is hidden. */
export const startMusic = () => {
  if (!playlist.length || audio) return
  audio = new Audio()
  audio.volume = 0
  audio.loop = true
  audio.preload = 'auto'
  follow()

  const unlock = () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    unlocked = true
    play()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)

  document.addEventListener('visibilitychange', () => {
    if (!audio || level <= 0) return
    if (document.hidden) return audio.pause()
    play()
  })
}
