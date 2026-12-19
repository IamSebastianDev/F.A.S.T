import { choosePerk } from '../../src/game/season/choose-perk'
import { perkOffers } from '../../src/game/season/perk-offers'
import { type Run } from '../../src/game/season/run'
import { estimate } from './estimate'

/** After a race: the perk that makes the car fastest; the first on offer for a player who does not weigh things up. */
export const pickPerk = (run: Run, weighs: boolean): Run => {
  const options = perkOffers(run).map((id) => choosePerk(run, id))
  return weighs ? options.reduce((best, next) => (estimate(next, 0) > estimate(best, 0) ? next : best)) : options[0]
}
