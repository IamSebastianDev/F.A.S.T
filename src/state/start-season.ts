import { K } from '../game/career/k'
import { newRun } from '../game/season/new-run'
import { run } from './run'

export const startSeason = () => {
  K.addSeason()
  run.set(newRun())
}
