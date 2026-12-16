import { html, mounted } from '@grainular/nord'
import { PLAYER_ID, type TrackDef, type Weather } from '../game/data'

const W = 320
const H = 132

export interface CarDot { id: string; color: string; target: number }

function buildPath(points: [number, number][]) {
  const n = points.length
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n]
    for (let k = 0; k < 24; k++) {
      const t = k / 24
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]) + 6])
    }
  }
  const len = [0]
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1], b = pts[i % pts.length]
    len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  const total = len[len.length - 1]
  const at = (frac: number): [number, number] => {
    const d = (((frac % 1) + 1) % 1) * total
    let lo = 0, hi = pts.length
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= d) lo = m; else hi = m }
    const a = pts[lo], b = pts[(lo + 1) % pts.length]
    const f = (d - len[lo]) / Math.max(0.001, len[lo + 1] - len[lo])
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  }
  return { pts, at }
}

/** Pixel circuit. Reads car targets and weather every frame; cars ease toward their targets. */
export function TrackView(track: TrackDef, cars: () => CarDot[], weather: () => Weather) {
  const path = buildPath(track.path)
  const cur: Record<string, number> = {}
  const paint = mounted<HTMLCanvasElement>((canvas) => {
    const g = canvas.getContext('2d')!
    let raf = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const wx = weather()
      const t = now / 1000

      // Night circuit: dark infield with a survey grid.
      g.fillStyle = wx === 'cold' ? '#0f1a26' : wx === 'hot' ? '#1c1512' : '#10151d'
      g.fillRect(0, 0, W, H)
      g.fillStyle = 'rgba(63,208,255,.07)'
      for (let x = 0; x < W; x += 16) g.fillRect(x, 0, 1, H)
      for (let y = 0; y < H; y += 16) g.fillRect(0, y, W, 1)

      const stroke = (width: number, color: string, dash?: number[]) => {
        g.beginPath()
        path.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
        g.closePath()
        g.lineWidth = width
        g.strokeStyle = color
        g.lineJoin = 'round'
        g.setLineDash(dash ?? [])
        g.stroke()
        g.setLineDash([])
      }
      stroke(15, '#ffb000', [4, 4])
      stroke(12, '#2a3040')
      stroke(1, 'rgba(242,240,230,.28)', [2, 7])
      const [sx, sy] = path.at(0)
      const [nx, ny] = path.at(0.004)
      const dx = nx - sx, dy = ny - sy, dl = Math.hypot(dx, dy) || 1
      for (let k = -5; k <= 5; k++) {
        g.fillStyle = k % 2 ? '#0d0f14' : '#f2f0e6'
        g.fillRect(Math.round(sx + (-dy / dl) * k - 1), Math.round(sy + (dx / dl) * k - 1), 2, 2)
      }

      for (const c of [...cars()].sort((a, b) => a.target - b.target)) {
        const have = cur[c.id]
        const v = have == null ? c.target : have + (c.target - have) * 0.09
        cur[c.id] = Math.abs(c.target - v) < 0.0005 ? c.target : v
        const [x, y] = path.at(cur[c.id]).map(Math.round)
        g.fillStyle = '#0d0f14'
        g.fillRect(x - 4, y - 4, 8, 8)
        g.fillStyle = c.color
        g.fillRect(x - 3, y - 3, 6, 6)
        if (c.id === PLAYER_ID) {
          g.fillStyle = Math.floor(t * 4) % 2 ? '#ffb000' : '#f2f0e6'
          g.fillRect(x - 5, y - 5, 10, 1); g.fillRect(x - 5, y + 4, 10, 1)
          g.fillRect(x - 5, y - 5, 1, 10); g.fillRect(x + 4, y - 5, 1, 10)
          g.fillRect(x - 1, y - 10, 2, 3); g.fillRect(x - 2, y - 10, 4, 1)
        }
      }

      if (wx === 'rain' || wx === 'storm') {
        g.fillStyle = wx === 'rain' ? 'rgba(63,208,255,.5)' : 'rgba(123,224,106,.4)'
        for (let i = 0; i < 46; i++) g.fillRect(W - ((i * 53 + Math.floor(t * 90)) % W), (i * 37 + Math.floor(t * 200)) % H, 1, 4)
      }
      if (wx === 'storm' && Math.floor(t * 10) % 23 === 0) { g.fillStyle = 'rgba(242,240,230,.45)'; g.fillRect(0, 0, W, H) }
      if (wx === 'wind') {
        g.fillStyle = 'rgba(242,240,230,.3)'
        for (let i = 0; i < 9; i++) g.fillRect((i * 71 + Math.floor(t * 160)) % (W + 40) - 20, 10 + i * 13, 16 + (i % 3) * 6, 1)
      }
      if (wx === 'cold') {
        g.fillStyle = 'rgba(242,240,230,.7)'
        for (let i = 0; i < 30; i++) g.fillRect((i * 47 + Math.floor(Math.sin(t + i) * 4)) % W, (i * 29 + Math.floor(t * 18)) % H, 1, 1)
      }
      if (wx === 'hot') { g.fillStyle = `rgba(255,122,47,${0.1 + Math.sin(t * 3) * 0.04})`; g.fillRect(0, 0, W, H) }
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  })
  return html`<canvas class="track" width="${W}" height="${H}" ${paint}></canvas>`
}
