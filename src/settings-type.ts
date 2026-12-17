import { type Resolution } from './platform/resolution'
import { type DisplayMode } from './platform/display-mode'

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
