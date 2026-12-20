import { type Stacks } from '../car/stacks'
import { type SectionType } from '../defs/section-type'
import { type Weather } from '../defs/weather-type'
import { type Entrant } from './entrant'
import { type SessionKind } from './session-kind'

export type Session = {
  kind: SessionKind
  laps: number
  /** next lap to run, 1-based; laps+1 once finished */
  lap: number
  /** next section within the lap, 0-based */
  sec: number
  sections: SectionType[]
  weather: Weather[]
  entrants: Entrant[]
  condition: number
  /** Fitting cards the player has played this lap. */
  streak: number
  /** Whether a wrong card has been made to fit this lap. */
  improvised: boolean
  /** Places the player has gained, section by section. */
  overtakes: number
  /** The crew's counts, growing as you drive. */
  stacks: Stacks
  /** Typical pace for one section, for spacing cars on screen and on the grid. */
  refPace: number
}
