import { type Weather } from '../../game/defs/weather'
import { token } from '../../ui/token'
import { type Brush } from './brush'
import { type Path } from './build-path'
import { ART_H, ART_W, INK, KERB_COLOR, KERB_WIDTH, LIVE_KERB_WIDTH, PAPER, ROAD_COLOR, ROAD_WIDTH } from './constants'

const GROUND: Partial<Record<Weather, string>> = { cold: '--ground-cold', hot: '--ground-hot' }
const GRID_STEP = 16
/** The faint grid on the ground, and the dashed line down the middle of the road. */
const GRID_ALPHA = 0.07
const LANE_ALPHA = 0.28

/** Which stretch of the lap is which section, and which one is being driven (-1 for none). */
export type SectionColours = { colors: string[]; now: number }

const ground = ({ g, width, height, scale, px }: Brush, weather: Weather) => {
  g.fillStyle = token(GROUND[weather] ?? '--ground')
  g.fillRect(0, 0, width, height)
  g.fillStyle = token('--cyan')
  g.globalAlpha = GRID_ALPHA
  const line = Math.max(1, Math.round(scale / 2))
  for (let x = 0; x < ART_W; x += GRID_STEP) g.fillRect(px(x), 0, line, height)
  for (let y = 0; y < ART_H; y += GRID_STEP) g.fillRect(0, px(y), width, line)
  g.globalAlpha = 1
}

/** Stroke the points from `from` to `to`, wrapping around the lap. */
const trace = (g: CanvasRenderingContext2D, pts: Path['pts'], from: number, to: number) => {
  g.beginPath()
  for (let i = from; i <= to; i++) {
    const [x, y] = pts[i % pts.length]
    if (i === from) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.lineJoin = 'round'
  g.stroke()
}

/** One kerb colour per section; the section being driven is wider, solid and pulsing. */
const kerbs = ({ g, time }: Brush, path: Path, sections: SectionColours | undefined) => {
  if (!sections) {
    g.lineWidth = KERB_WIDTH
    g.strokeStyle = KERB_COLOR()
    g.setLineDash([4, 4])
    trace(g, path.pts, 0, path.pts.length)
    return
  }
  // Sections are equal shares of the lap's distance, the same measure the cars move by.
  const n = sections.colors.length
  sections.colors.forEach((color, k) => {
    const live = k === sections.now
    g.lineWidth = live ? LIVE_KERB_WIDTH + Math.sin(time * 6) * 1.5 : KERB_WIDTH
    g.strokeStyle = color
    g.globalAlpha = live || sections.now < 0 ? 1 : 0.6
    g.setLineDash(live ? [] : [4, 4])
    const from = path.indexAt(k / n)
    const to = path.indexAt((k + 1) / n)
    trace(g, path.pts, from, to + (to <= from ? path.pts.length : 0) + 1)
  })
  g.globalAlpha = 1
}

const tarmac = ({ g }: Brush, path: Path) => {
  g.setLineDash([])
  g.lineWidth = ROAD_WIDTH
  g.strokeStyle = ROAD_COLOR()
  trace(g, path.pts, 0, path.pts.length)
  g.lineWidth = 1
  g.strokeStyle = PAPER()
  g.globalAlpha = LANE_ALPHA
  g.setLineDash([2, 7])
  trace(g, path.pts, 0, path.pts.length)
  g.setLineDash([])
  g.globalAlpha = 1
}

/** A chequered line across the road where the lap starts. */
const startLine = ({ g, px, unit }: Brush, path: Path) => {
  const [sx, sy] = path.at(0)
  const [nx, ny] = path.at(0.004)
  const length = Math.hypot(nx - sx, ny - sy) || 1
  const across = [-(ny - sy) / length, (nx - sx) / length]
  for (let k = -5; k <= 5; k++) {
    g.fillStyle = k % 2 ? INK() : PAPER()
    g.fillRect(px(sx + across[0] * k - 1), px(sy + across[1] * k - 1), unit * 2, unit * 2)
  }
}

/** The ground, the kerbs, the tarmac and the start line. The road is stroked smooth at full resolution. */
export const paintRoad = (brush: Brush, path: Path, weather: Weather, sections?: SectionColours) => {
  const { g, scale } = brush
  g.setTransform(1, 0, 0, 1, 0, 0)
  ground(brush, weather)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  kerbs(brush, path, sections)
  tarmac(brush, path)
  g.setTransform(1, 0, 0, 1, 0, 0)
  startLine(brush, path)
}
