import { grain } from '@grainular/grains'
import { setMusicLevel } from './fx/music'
import { sfx } from './fx/sfx'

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
}
