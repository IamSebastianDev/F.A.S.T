import { perkWith } from '../car/perk-with'
import { RULES } from '../rules'
import { type Deeds } from './deeds'

/** Race points for what you did on track. */
export const pointsFor = (d: Deeds, perks: string[]) =>
  d.flawless * RULES.racePoints.flawless
  + d.fastest * RULES.racePoints.fastest
  + d.overtakes * RULES.racePoints.overtakes * (perkWith(perks, 'overtakePoints')?.overtakePoints ?? 1)
