import { CAR_HEADINGS, INK, PAPER } from './constants'

// One car, seen from above and facing right. C body, L highlight, D shade, K tyres, W helmet, G visor.
const CAR = [
  '..KKK....KKK...',
  'C.KKK....KKK..C',
  'C.DDDCCC.DDD..C',
  'CCCCCCCCCCCCC.C',
  'CDCCWWGCCLLLLLC',
  'CCCCCCCCCCCCC.C',
  'C.DDDCCC.DDD..C',
  'C.KKK....KKK..C',
  '..KKK....KKK...',
]
const CAR_W = CAR[0].length
const CAR_H = CAR.length

/** Side of the square a turned car fits in, in cells. */
export const CAR_BOX = 19

/** The car turned to each heading, as grids of cells. It is sampled cell by cell, so it stays hard-edged. */
const TURNED: string[][] = Array.from({ length: CAR_HEADINGS }, (_, heading) => {
  const angle = (heading / CAR_HEADINGS) * Math.PI * 2
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const mid = (CAR_BOX - 1) / 2
  return Array.from({ length: CAR_BOX }, (_, y) =>
    Array.from({ length: CAR_BOX }, (_, x) => {
      const sx = Math.round((x - mid) * cos + (y - mid) * sin + (CAR_W - 1) / 2)
      const sy = Math.round(-(x - mid) * sin + (y - mid) * cos + (CAR_H - 1) / 2)
      return CAR[sy]?.[sx] ?? '.'
    }).join(''),
  )
})

/** The sprite for a direction of travel given in radians. */
export const carFacing = (radians: number) => TURNED[((Math.round((radians / (Math.PI * 2)) * CAR_HEADINGS) % CAR_HEADINGS) + CAR_HEADINGS) % CAR_HEADINGS]

/** A colour mixed towards black (0) or white (255). */
const mix = (hex: string, towards: number, amount: number) => {
  const n = parseInt(hex.slice(1), 16)
  const channel = (v: number) => Math.round(v + (towards - v) * amount)
  return `rgb(${channel((n >> 16) & 255)},${channel((n >> 8) & 255)},${channel(n & 255)})`
}

/** Paint for each letter of the sprite, for a car of this colour. The player's helmet is amber. */
export const carPaint = (color: string, helmet: string = PAPER()): Record<string, string> => ({
  C: color,
  L: mix(color, 255, 0.45),
  D: mix(color, 0, 0.45),
  K: INK(),
  W: helmet,
  G: INK(),
})
