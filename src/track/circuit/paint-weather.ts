import { type Weather } from '../../game/defs/weather'
import { type Brush } from './brush'
import { ART_H, ART_W } from './constants'

const drops = ({ g, px, unit, time }: Brush, color: string) => {
  g.fillStyle = color
  for (let i = 0; i < 46; i++) {
    g.fillRect(px(ART_W - ((i * 53 + Math.floor(time * 90)) % ART_W)), px((i * 37 + Math.floor(time * 200)) % ART_H), unit, unit * 4)
  }
}

const rain = (brush: Brush) => drops(brush, 'rgba(63,208,255,.5)')

/** Green rain, and now and then a flash of lightning. */
const storm = (brush: Brush) => {
  drops(brush, 'rgba(123,224,106,.4)')
  if (Math.floor(brush.time * 10) % 23 !== 0) return
  brush.g.fillStyle = 'rgba(242,240,230,.45)'
  brush.g.fillRect(0, 0, brush.width, brush.height)
}

const wind = ({ g, px, unit, time }: Brush) => {
  g.fillStyle = 'rgba(242,240,230,.3)'
  for (let i = 0; i < 9; i++) {
    g.fillRect(px(((i * 71 + Math.floor(time * 160)) % (ART_W + 40)) - 20), px(10 + i * 13), px(16 + (i % 3) * 6), unit)
  }
}

const snow = ({ g, px, unit, time }: Brush) => {
  g.fillStyle = 'rgba(242,240,230,.7)'
  for (let i = 0; i < 30; i++) {
    g.fillRect(px((i * 47 + Math.floor(Math.sin(time + i) * 4)) % ART_W), px((i * 29 + Math.floor(time * 18)) % ART_H), unit, unit)
  }
}

const heat = ({ g, width, height, time }: Brush) => {
  g.fillStyle = `rgba(255,122,47,${0.1 + Math.sin(time * 3) * 0.04})`
  g.fillRect(0, 0, width, height)
}

const PAINT: Partial<Record<Weather, (brush: Brush) => void>> = { rain, storm, wind, cold: snow, hot: heat }

/** Whatever is falling, blowing or shimmering over the circuit. */
export const paintWeather = (brush: Brush, weather: Weather) => PAINT[weather]?.(brush)
