import { RULES } from '../rules'
import { crewBonus } from './crew-bonus'
import { type PartInstance } from './part-instance'

/** How many parts the car holds: its bays, what the crew adds, and one for every compact part. */
export const partSlots = (car: { crew: string[]; parts: PartInstance[] }) =>
  RULES.partSlots + crewBonus(car.crew, 'partSlots') + car.parts.filter((p) => p.mod === 'compact').length
