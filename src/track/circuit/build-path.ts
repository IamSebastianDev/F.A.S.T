import { PATH_OFFSET_Y, PATH_STEPS } from './constants'

type Point = [number, number]

/** Catmull-Rom interpolation of one coordinate between b and c. */
const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)

/** A closed, smooth curve through a track's corner points, and a way to find the point a fraction of a lap along it. */
export const buildPath = (corners: Point[]) => {
  const n = corners.length
  const pts: Point[] = corners.flatMap((p1, i) => {
    const p0 = corners[(i - 1 + n) % n]
    const p2 = corners[(i + 1) % n]
    const p3 = corners[(i + 2) % n]
    return Array.from({ length: PATH_STEPS }, (_, k): Point => {
      const t = k / PATH_STEPS
      return [spline(p0[0], p1[0], p2[0], p3[0], t), spline(p0[1], p1[1], p2[1], p3[1], t) + PATH_OFFSET_Y]
    })
  })

  // Running length at every point, so a lap fraction maps to distance rather than point count.
  const len = [0]
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i % pts.length]
    len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  const total = len[len.length - 1]

  const at = (lap: number): Point => {
    const d = (((lap % 1) + 1) % 1) * total
    let lo = 0
    let hi = pts.length
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (len[mid] <= d) lo = mid
      else hi = mid
    }
    const a = pts[lo]
    const b = pts[(lo + 1) % pts.length]
    const f = (d - len[lo]) / Math.max(0.001, len[lo + 1] - len[lo])
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }

  /** The point at or just before a fraction of a lap, by distance. */
  const indexAt = (lap: number) => {
    if (lap >= 1) return pts.length
    const d = lap * total
    let i = 0
    while (i + 1 < pts.length && len[i + 1] <= d) i++
    return i
  }

  return { pts, at, indexAt }
}

export type Path = ReturnType<typeof buildPath>
