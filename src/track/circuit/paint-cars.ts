import { PLAYER_ID } from '../../game/constants'
import { token } from '../../ui/token'
import { type Brush } from './brush'
import { type Path } from './build-path'
import { CAR_BOX, carFacing, carPaint } from './car-sprite'
import { CAR_ARRIVED, CAR_EASE, CAR_MOVING, HEADING_LOOKAHEAD, INK, MARKER } from './constants'

/** A car on the circuit: who it is and how far round the lap it should be. */
export type CarDot = { id: string; color: string; target: number }

/** Where each car currently is, easing towards its target. Kept between frames. */
export type CarPositions = Record<string, number>

const TRAIL_DOTS = 4
/** The car's shadow, one cell down and right. */
const SHADOW_ALPHA = 0.35
const TRAIL_START = 0.012
const TRAIL_GAP = 0.007

/** A short fading trail behind a car that is on the move. */
const exhaust = ({ g, px, unit }: Brush, path: Path, at: number, color: string) => {
  g.fillStyle = color
  for (let k = 1; k <= TRAIL_DOTS; k++) {
    const [x, y] = path.at(at - TRAIL_START - TRAIL_GAP * k)
    g.globalAlpha = 0.5 - k * 0.1
    g.fillRect(px(x) - unit, px(y) - unit, unit * 2, unit * 2)
  }
  g.globalAlpha = 1
}

/** The sprite for the car's heading, one whole-pixel cell at a time, over its shadow. */
const body = ({ g, px, unit }: Brush, x: number, y: number, heading: number, paint: Record<string, string>) => {
  const grid = carFacing(heading)
  const left = px(x) - Math.floor((CAR_BOX * unit) / 2)
  const top = px(y) - Math.floor((CAR_BOX * unit) / 2)
  const cells = grid.flatMap((row, r) => [...row].map((ch, q) => ({ ch, q, r }))).filter(({ ch }) => ch !== '.')

  g.fillStyle = token('--black')
  g.globalAlpha = SHADOW_ALPHA
  for (const { q, r } of cells) g.fillRect(left + (q + 1) * unit, top + (r + 1) * unit, unit, unit)
  g.globalAlpha = 1
  for (const { ch, q, r } of cells) {
    g.fillStyle = paint[ch]
    g.fillRect(left + q * unit, top + r * unit, unit, unit)
  }
}

/** A bobbing arrow over the player's car. */
const marker = ({ g, px, unit, time }: Brush, x: number, y: number) => {
  const cx = px(x)
  const top = px(y) - unit * (12 + (Math.floor(time * 4) % 2))
  g.fillStyle = INK()
  g.fillRect(cx - unit * 3, top - unit, unit * 6, unit * 5)
  g.fillStyle = MARKER()
  g.fillRect(cx - unit * 2, top, unit * 4, unit * 2)
  g.fillRect(cx - unit, top + unit * 2, unit * 2, unit)
}

/** Move every car a step towards its target and draw it, backmarkers first. */
export const paintCars = (brush: Brush, path: Path, cars: CarDot[], positions: CarPositions) => {
  for (const car of [...cars].sort((a, b) => a.target - b.target)) {
    const was = positions[car.id]
    const eased = was == null ? car.target : was + (car.target - was) * CAR_EASE
    const at = Math.abs(car.target - eased) < CAR_ARRIVED ? car.target : eased
    positions[car.id] = at

    const [x, y] = path.at(at)
    const [ax, ay] = path.at(at + HEADING_LOOKAHEAD)
    const you = car.id === PLAYER_ID

    if (Math.abs(car.target - eased) > CAR_MOVING) exhaust(brush, path, at, car.color)
    body(brush, x, y, Math.atan2(ay - y, ax - x), carPaint(car.color, you ? MARKER() : undefined))
    if (you) marker(brush, x, y)
  }
}
