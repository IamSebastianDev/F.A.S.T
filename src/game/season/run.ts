import { type PartInstance } from '../car/part-instance'
import { type CarLook } from '../defs/car-look'
import { type Stats } from '../stats/stats'
import { type Weekend } from './weekend'
import { type Shop } from './shop'
import { type Stage } from './stage'
import { type Summary } from './summary'

export type Run = {
  weekend: number
  sessionIdx: number
  stage: Stage
  money: number
  /** Earned by driving well, spent on part levels. */
  racePoints: number
  /** The driver's perks, one chosen after every race. */
  perks: string[]
  /** The last weekend a lucky wrench saved an upgrade. */
  wrenchUsed: number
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
  /**
   * Everything random in the season comes from this: the calendar and its weather, every shop and restock, card
   * draws, rival picks and pace. The same seed replays the same season, given the same choices and unlocks.
   */
  seed: number
  /** What this season has counted so far; it joins the career's when the season ends. */
  stats: Stats
  /** How the player's car looks. */
  car: CarLook
  /** The seven legends of the ladder, in round order; set once the player takes them on after the title. */
  legends?: string[]
}
