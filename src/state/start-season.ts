import { K } from '../game/career/k'
import { type CarLook } from '../game/defs/car-look'
import { newRun } from '../game/season/new-run'
import { foldSeason } from './fold-season'
import { run } from './run'

/** Begin a season from its seed, with the car the player picked; the career remembers the car for next time. */
export const startSeason = (seed: number, car: CarLook) => {
  foldSeason()
  K.addSeason()
  K.setCar(car)
  run.set(newRun(seed, car))
}
