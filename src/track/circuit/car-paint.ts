
import { COLOR } from './color'

/** A colour mixed towards black (0) or white (255). */
const mix = (hex: string, towards: number, amount: number) => {
  const n = parseInt(hex.slice(1), 16)
  const channel = (v: number) => Math.round(v + (towards - v) * amount)
  return `rgb(${channel((n >> 16) & 255)},${channel((n >> 8) & 255)},${channel(n & 255)})`
}

/** Paint for each letter of the sprite, for a car of this colour. The player's helmet is amber. */
export const carPaint = (color: string, helmet: string = COLOR.PAPER()): Record<string, string> => ({
  C: color,
  L: mix(color, 255, 0.45),
  D: mix(color, 0, 0.45),
  K: COLOR.INK(),
  W: helmet,
  G: COLOR.INK(),
})
