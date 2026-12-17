import { cardFits } from '../defs/cards'
import { PART } from '../defs/parts'
import { type SectionType } from '../defs/sections'
import { type Per, type Trait, type When } from '../defs/traits'
import { type Weather } from '../defs/weather'
import { type Car } from './car'

export type LapCtx = {
  weather: Weather
  lap: number
  laps: number
  section: SectionType
  /** Sections per lap; per-lap wear is spread across them. */
  perLap: number
  pos: number
  field: number
  condition: number
  /** The driving card played on this section. */
  card: string
  /** Fitting cards already played this lap. */
  streak: number
}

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

/** Rules that depend only on where the part is bolted, not on the lap. */
export const bayActive = (when: When | undefined, car: Car, bay: number): boolean => {
  if (!when) return true
  if (when.bay === 'first' && bay !== 0) return false
  if (when.bay === 'last' && bay !== car.parts.length - 1) return false
  if (when.after && (bay < 1 || PART[car.parts[bay - 1].defId].category !== when.after)) return false
  return true
}

export const isActive = (when: When | undefined, ctx: LapCtx, car?: Car, bay = -1): boolean => {
  if (!when) return true
  if (car && !bayActive(when, car, bay)) return false
  if (when.weather && !when.weather.includes(ctx.weather)) return false
  if (when.lap === 'first' && ctx.lap !== 1) return false
  if (when.lap === 'final' && ctx.lap !== ctx.laps) return false
  if (when.lap === 'odd' && ctx.lap % 2 === 0) return false
  if (when.lap === 'late' && ctx.lap < 3) return false
  if (when.pos === 'lead' && ctx.pos !== 1) return false
  if (when.pos === 'chase' && ctx.pos === 1) return false
  if (when.pos === 'last' && ctx.pos !== ctx.field) return false
  if (when.section && !when.section.includes(ctx.section)) return false
  if (when.match != null && when.match !== cardFits(ctx.card, ctx.section)) return false
  if (when.state === 'damaged' && ctx.condition >= 50) return false
  if (when.state === 'healthy' && ctx.condition < 50) return false
  return true
}

export const scaled = (t: Trait, car: Car, bay = -1, streak = 0): number => {
  const e = t.effect
  if (e.kind === 'weatherproof') return 0
  if (e.kind === 'amp') return e.amount
  // A ×Boost that scales compounds: ×1.2 per part is ×1.2 × 1.2 × …
  if (e.kind === 'xmult') return t.per ? e.amount ** countFor(t.per, car, bay, streak) : e.amount
  let v = e.amount * countFor(t.per, car, bay, streak)
  if (t.cap) v = Math.sign(v) * Math.min(Math.abs(v), t.cap)
  return v
}
