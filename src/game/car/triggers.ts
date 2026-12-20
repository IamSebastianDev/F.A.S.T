import { CREW } from '../defs/crew'
import { PART } from '../defs/part'
import { actingCrew } from './acting-crew'
import { type Car } from './car'

/** How often the part in a bay triggers: once, and once more for every crew member who makes it. */
export const triggers = (car: Car, bay: number, finalLap: boolean): number => {
  const { category, rarity } = PART[car.parts[bay].defId]
  return 1 + actingCrew(car.crew).filter(({ as }) => {
    const again = CREW[as].again
    return again
      && (!again.bay || bay === (again.bay === 'first' ? 0 : car.parts.length - 1))
      && (!again.category || again.category === category)
      && (!again.rarity || again.rarity === rarity)
      && (!again.lap || finalLap)
  }).length
}
