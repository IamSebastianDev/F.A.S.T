import { type Weather } from '../../game/defs/weather'
import { token } from '../../ui/token'
import { type Brush } from './brush'
import { ART_H, ART_W } from './constants'

/** Fill with a theme colour at a strength, leaving the canvas at full strength afterwards. */
const tint = ({ g }: Brush, name: string, alpha: number, draw: () => void) => {
  g.fillStyle = token(name)
  g.globalAlpha = alpha
  draw()
  g.globalAlpha = 1
}

const drops = (brush: Brush, name: string, alpha: number) => {
  const { g, px, unit, time } = brush
  tint(brush, name, alpha, () => {
    for (let i = 0; i < 46; i++) {
      g.fillRect(px(ART_W - ((i * 53 + Math.floor(time * 90)) % ART_W)), px((i * 37 + Math.floor(time * 200)) % ART_H), unit, unit * 4)
    }
  })
}

const rain = (brush: Brush) => drops(brush, '--cyan', 0.5)

/** Green rain, and now and then a flash of lightning. */
const storm = (brush: Brush) => {
  drops(brush, '--green', 0.4)
  if (Math.floor(brush.time * 10) % 23 !== 0) return
  tint(brush, '--text', 0.45, () => brush.g.fillRect(0, 0, brush.width, brush.height))
}

const wind = (brush: Brush) => {
  const { g, px, unit, time } = brush
  tint(brush, '--text', 0.3, () => {
    for (let i = 0; i < 9; i++) {
      g.fillRect(px(((i * 71 + Math.floor(time * 160)) % (ART_W + 40)) - 20), px(10 + i * 13), px(16 + (i % 3) * 6), unit)
    }
  })
}

const snow = (brush: Brush) => {
  const { g, px, unit, time } = brush
  tint(brush, '--text', 0.7, () => {
    for (let i = 0; i < 30; i++) {
      g.fillRect(px((i * 47 + Math.floor(Math.sin(time + i) * 4)) % ART_W), px((i * 29 + Math.floor(time * 18)) % ART_H), unit, unit)
    }
  })
}

/** A shimmer that breathes over the whole circuit. */
const heat = (brush: Brush) => tint(brush, '--orange', 0.1 + Math.sin(brush.time * 3) * 0.04, () => brush.g.fillRect(0, 0, brush.width, brush.height))

const PAINT: Partial<Record<Weather, (brush: Brush) => void>> = { rain, storm, wind, cold: snow, hot: heat }

/** Whatever is falling, blowing or shimmering over the circuit. */
export const paintWeather = (brush: Brush, weather: Weather) => PAINT[weather]?.(brush)
