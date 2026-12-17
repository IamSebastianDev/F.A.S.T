import { CAR_HEADINGS } from './car-headings'
import { CAR_BOX } from './car-box'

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
