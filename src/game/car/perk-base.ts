import { PERK } from '../defs/perk'
import { type Car } from './car'
import { scaled } from './scaled'

/** Base the driver's perks add to every stat. */
export const perkBase = (car: Car) =>
  car.perks.flatMap((id) => PERK[id].traits ?? []).reduce((sum, t) => sum + (t.effect.kind === 'base' ? scaled(t, car) : 0), 0)
