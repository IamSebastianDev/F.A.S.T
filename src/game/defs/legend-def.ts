import { type DriverDef } from './driver-def'
import { type LegendStyle } from './legend-style'

/** A challenger after the title: a driver with a style and something to say. */
export type LegendDef = DriverDef & {
  style: LegendStyle
  /** Said on the radio before the round, after they beat you, and after you beat them. */
  lines: { intro: string; win: string; lose: string }
}
