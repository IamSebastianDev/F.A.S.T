import { CREW } from '../defs/crew'
import { actingCrew } from './acting-crew'
import { type Car } from './car'
import { scaled } from './scaled'

/** Base the crew adds to every stat. */
export const crewBase = (car: Car) =>
  actingCrew(car.crew).flatMap(({ as }) => (CREW[as].traits ?? []).map((t) => (t.effect.kind === 'base' ? scaled(t, car, -1, 0, 1, car.stacks[as] ?? 0) : 0))).reduce((a, b) => a + b, 0)
