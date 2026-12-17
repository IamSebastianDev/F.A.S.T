import { type PartInstance } from '../car/part-instance'
import { type Weekend } from './weekend'
import { type Shop } from './shop'
import { type Stage } from './stage'
import { type Summary } from './summary'

export type Run = {
  weekend: number
  sessionIdx: number
  stage: Stage
  money: number
  parts: PartInstance[]
  crew: string[]
  /** Driving cards. A hand is drawn from these every lap. */
  deck: string[]
  alive: string[]
  schedule: Weekend[]
  shop: Shop
  lastOrder: string[]
  refPace: number
  summary: Summary | null
  /** Seeds every session's card draws, rival picks and pace, so restarting a session replays the same luck. */
  seed: number
  /** The seven legends of the ladder, in round order; set once the player takes them on after the title. */
  legends?: string[]
}
