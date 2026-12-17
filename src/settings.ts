import { grain } from '@grainular/grains'
import { setMusicLevel } from './fx/music'
import { sfx } from './fx/sfx'
import { type Resolution } from './platform/constants'
import { applyDisplay, type DisplayMode } from './platform/display'

export interface Settings {
  /** Sound effects, 0–10. */
  volume: number
  /** Music, 0–10. */
  music: number
  haptics: boolean
  shake: boolean
  reduceMotion: boolean
  plainFont: boolean
  /** The crew chief's radio hints. */
  hints: boolean
  /** Lap playback speed. */
  speed: number
  /** Desktop app: a window, or the whole screen. */
  display: DisplayMode
  /** Desktop app: what the game is drawn at in fullscreen. A windowed window is simply resized. */
  resolution: Resolution
  /**
   * `sharp` scales the game in steps that keep pixels crisp; `fill` uses every pixel of the window;
   * `expand` keeps the sharp step and grows the play area to fill the window instead (prototype).
   */
  scaling: 'sharp' | 'fill' | 'expand'
}

const KEY = 'fast.settings.v1'

function load(): Settings {
  const base: Settings = {
    volume: localStorage.getItem('fast.muted') === '1' ? 0 : 7,
    music: 6,
    haptics: true,
    shake: true,
    reduceMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    plainFont: false,
    display: 'windowed',
    resolution: 'native',
    scaling: 'sharp',
    hints: true,
    speed: Number(localStorage.getItem('fast.speed')) || 1,
  }
  try { return { ...base, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return base }
}

export const settings = grain<Settings>(load())

function apply(s: Settings) {
  sfx.configure(s.volume / 10, s.haptics)
  setMusicLevel(s.music / 10)
  const root = document.documentElement.classList
  root.toggle('reduce-motion', s.reduceMotion)
  root.toggle('plain-font', s.plainFont)
}
apply(settings())

export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
  const next = { ...settings(), [k]: v }
  settings.set(next)
  apply(next)
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode */ }
  if (k === 'display') void applyDisplay(next.display)
}
