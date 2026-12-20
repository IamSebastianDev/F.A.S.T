import { type When } from '../defs/when'
import { type Car } from './car'
import { bayActive } from './bay-active'
import { type LapCtx } from './lap-ctx'

export const isActive = (when: When | undefined, ctx: LapCtx & { match: boolean; stack?: number }, car?: Car, bay = -1): boolean => {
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
  if (when.match != null && when.match !== ctx.match) return false
  if (when.opening && (ctx.lap !== 1 || ctx.sec !== 0)) return false
  if (when.quali && !ctx.quali) return false
  if (when.every && ((ctx.stack ?? 0) + 1) % when.every) return false
  if (when.state === 'damaged' && ctx.condition >= 50) return false
  if (when.state === 'healthy' && ctx.condition < 50) return false
  return true
}
