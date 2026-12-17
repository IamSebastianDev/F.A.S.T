import { music } from './music'

/** How long the music takes to come in, go out, or settle on a new volume. */
const FADE_MS = 1200

/** How often the volume moves while fading. */
const FADE_TICK_MS = 30

/**
 * Ease the volume to `target` (0–1), then call `done`. Runs on a timer rather than animation frames,
 * which stop in a background window and would leave a track switch hanging.
 */
export const fadeTo = (target: number, done: () => void = () => {}) => {
  clearInterval(music.fade)
  const el = music.audio
  if (!el) return done()
  const from = el.volume
  const began = performance.now()
  music.fade = window.setInterval(() => {
    const f = Math.min(1, (performance.now() - began) / FADE_MS)
    // Kept inside 0–1: the browser throws on anything outside, and float error can land just past an end.
    el.volume = Math.min(1, Math.max(0, from + (target - from) * f))
    if (f < 1) return
    clearInterval(music.fade)
    done()
  }, FADE_TICK_MS)
}
