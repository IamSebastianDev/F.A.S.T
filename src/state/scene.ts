import { type Scene } from '../fx/scene'
import { type ScreenName } from './screen-name'

/** Which music goes with each screen. */
export const SCENE: Record<ScreenName, Scene> = {
  title: 'menu',
  hq: 'menu',
  over: 'menu',
  champion: 'menu',
  legend: 'menu',
  overview: 'garage',
  shop: 'garage',
  perks: 'garage',
  session: 'race',
}
