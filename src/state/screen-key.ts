import { combined } from '@grainular/grains'
import { type Run } from '../game/season/run'
import { pick } from '../ui/pick'
import { slot } from './slot'
import { run } from './run'
import { type ScreenName } from './screen-name'

/** Which screen a stage shows. A session stays mounted while its results are showing. */
const SCREEN: Record<Run['stage'], ScreenName> = {
  overview: 'overview',
  shop: 'shop',
  perks: 'perks',
  session: 'session',
  results: 'session',
  over: 'over',
  champion: 'champion',
  legend: 'legend',
}

/** One key per mounted screen: the screen, and the session it belongs to. */
export const screenKey = pick(combined([slot, run]), ([open, r]) => {
  if (open == null) return 'title'
  if (!r) return 'hq'
  return `${SCREEN[r.stage]}:${r.weekend}:${r.sessionIdx}`
})
