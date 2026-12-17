import { PART } from '../defs/part'
import { type When } from '../defs/when'
import { type Car } from './car'

/** Rules that depend only on where the part is bolted, not on the lap. */
export const bayActive = (when: When | undefined, car: Car, bay: number): boolean => {
  if (!when) return true
  if (when.bay === 'first' && bay !== 0) return false
  if (when.bay === 'last' && bay !== car.parts.length - 1) return false
  if (when.after && (bay < 1 || PART[car.parts[bay - 1].defId].category !== when.after)) return false
  return true
}
