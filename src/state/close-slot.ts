import { blankProfile } from '../game/career/blank-profile'
import { K } from '../game/career/k'
import { run } from './run'
import { career } from './career'
import { slot } from './slot'

export const closeSlot = () => {
  run.set(null)
  slot.set(null)
  career.set(null)
  K.use(blankProfile())
}
