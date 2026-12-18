import { ART } from './art'
import { ROAD } from './road'
import { OUTLINE } from './outline'

type Point = [number, number]

/**
 * A point between p1 and p2 (u from 0 to 1) on a centripetal Catmull-Rom curve through p0..p3. Unlike the
 * uniform kind, it never forms a cusp or a small loop where corners are unevenly spaced, which would draw the
 * kerbs with notches and spikes.
 */
const spline = (p0: Point, p1: Point, p2: Point, p3: Point, u: number): Point => {
  const knot = (a: Point, b: Point) => Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])))
  const t0 = 0
  const t1 = t0 + knot(p0, p1)
  const t2 = t1 + knot(p1, p2)
  const t3 = t2 + knot(p2, p3)
  const t = t1 + (t2 - t1) * u
  const lerp = (a: Point, b: Point, ta: number, tb: number): Point => {
    const w = (t - ta) / (tb - ta)
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]
  }
  const a1 = lerp(p0, p1, t0, t1)
  const a2 = lerp(p1, p2, t1, t2)
  const a3 = lerp(p2, p3, t2, t3)
  const b1 = lerp(a1, a2, t0, t2)
  const b2 = lerp(a2, a3, t1, t3)
  return lerp(b1, b2, t1, t2)
}

/** Room kept between the road's centre line and the picture's edge: half the widest kerb, and a little. */
const EDGE = ROAD.LIVE_KERB_WIDTH / 2 + 2

/**
 * The curve can swing past sharp corners and off the picture. Where it does, shrink it about its middle
 * until it fits, and move it back inside. A curve that already fits is left exactly as drawn.
 */
const fitInside = (pts: Point[]): Point[] => {
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const room = { x0: EDGE, x1: ART.W - EDGE, y0: EDGE, y1: ART.H - EDGE }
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
    return Array.from({ length: OUTLINE.STEPS }, (_, k): Point => {
      const [x, y] = spline(p0, p1, p2, p3, k / OUTLINE.STEPS)
      return [x, y + OUTLINE.OFFSET_Y]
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
