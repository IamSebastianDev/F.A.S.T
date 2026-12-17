import { CAR_BODIES } from '../../game/defs/car-bodies'
import { CAR_HEADINGS } from './car-headings'
import { CAR_BOX } from './car-box'

/** A body's grid turned to each heading, as grids of cells. It is sampled cell by cell, so it stays hard-edged. */
const turn = (grid: string[]): string[][] => {
  const w = grid[0].length
  const h = grid.length
  return Array.from({ length: CAR_HEADINGS }, (_, heading) => {
    const angle = (heading / CAR_HEADINGS) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const mid = (CAR_BOX - 1) / 2
    return Array.from({ length: CAR_BOX }, (_, y) =>
      Array.from({ length: CAR_BOX }, (_, x) => {
        const sx = Math.round((x - mid) * cos + (y - mid) * sin + (w - 1) / 2)
        const sy = Math.round(-(x - mid) * sin + (y - mid) * cos + (h - 1) / 2)
        return grid[sy]?.[sx] ?? '.'
      }).join(''),
    )
  })
}

/** Every body, turned to every heading. */
const TURNED: Record<string, string[][]> = Object.fromEntries(CAR_BODIES.map((b) => [b.id, turn(b.grid)]))

/** The sprite of a body for a direction of travel given in radians. */
export const carFacing = (radians: number, body: string) =>
  TURNED[body][((Math.round((radians / (Math.PI * 2)) * CAR_HEADINGS) % CAR_HEADINGS) + CAR_HEADINGS) % CAR_HEADINGS]
