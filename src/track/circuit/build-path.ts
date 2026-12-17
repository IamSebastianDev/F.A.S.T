import { ART_H, ART_W, LIVE_KERB_WIDTH, PATH_OFFSET_Y, PATH_STEPS } from './constants'

type Point = [number, number]

/** Catmull-Rom interpolation of one coordinate between b and c. */
const spline = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)

/** Room kept between the road's centre line and the picture's edge: half the widest kerb, and a little. */
const EDGE = LIVE_KERB_WIDTH / 2 + 2

/**
 * The curve can swing past sharp corners and off the picture. Where it does, shrink it about its middle
 * until it fits, and move it back inside. A curve that already fits is left exactly as drawn.
 */
const fitInside = (pts: Point[]): Point[] => {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const room = { x0: EDGE, x1: ART_W - EDGE, y0: EDGE, y1: ART_H - EDGE }
  if (x0 >= room.x0 && x1 <= room.x1 && y0 >= room.y0 && y1 <= room.y1) return pts
  const scale = Math.min(1, (room.x1 - room.x0) / (x1 - x0), (room.y1 - room.y0) / (y1 - y0))
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  // After shrinking, slide the curve the least distance that puts it inside.
  const half = { w: ((x1 - x0) * scale) / 2, h: ((y1 - y0) * scale) / 2 }
  const nx = Math.min(Math.max(cx, room.x0 + half.w), room.x1 - half.w)
  const ny = Math.min(Math.max(cy, room.y0 + half.h), room.y1 - half.h)
  return pts.map(([x, y]) => [nx + (x - cx) * scale, ny + (y - cy) * scale])
}

/** A closed, smooth curve through a track's corner points, and a way to find the point a fraction of a lap along it. */
export const buildPath = (corners: Point[]) => {
  const n = corners.length
  const curve: Point[] = corners.flatMap((p1, i) => {
    const p0 = corners[(i - 1 + n) % n]
    const p2 = corners[(i + 1) % n]
    const p3 = corners[(i + 2) % n]
    return Array.from({ length: PATH_STEPS }, (_, k): Point => {
      const t = k / PATH_STEPS
      return [spline(p0[0], p1[0], p2[0], p3[0], t), spline(p0[1], p1[1], p2[1], p3[1], t) + PATH_OFFSET_Y]
    })
  })
  const pts = fitInside(curve)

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
