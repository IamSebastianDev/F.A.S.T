import { DEFAULT_CAR } from '../defs/default-car'
import { blankStats } from '../stats/blank-stats'
import { type Profile } from './profile'

export const blankProfile = (): Profile => ({ traits: [], unlocked: [], seen: [], heard: [], best: 0, seasons: 0, titles: 0, legends: 0, car: DEFAULT_CAR, stats: blankStats(), open: false })
