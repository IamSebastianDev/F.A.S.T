import { PART } from '../defs/part'
import { type Per } from '../defs/per'
import { type Car } from './car'

/** `bay` is the index of the part the trait belongs to; only positional rules need it. */
export const countFor = (per: Per | undefined, car: Car, bay = -1, streak = 0): number => {
  if (!per) return 1
  if (per === 'streak') return streak
  if (per === 'before') return Math.max(0, bay)
  if (per === 'after') return bay < 0 ? 0 : car.parts.length - 1 - bay
  if (per === 'engine') return car.parts.filter((p) => PART[p.defId].category === 'Engine').length
  if (per === 'part') return car.parts.length
  if (per === 'kind') return bay < 0 ? 0 : car.parts.filter((p) => PART[p.defId].category === PART[car.parts[bay].defId].category).length
  if (per === 'defect') return car.parts.filter((p) => p.defect).length
  if (per === 'money5') return Math.floor(Math.max(0, car.money) / 5)
  const n: Record<string, number> = {}
  for (const p of car.parts) n[p.defId] = (n[p.defId] ?? 0) + 1
  return car.parts.filter((p) => n[p.defId] > 1).length
}
