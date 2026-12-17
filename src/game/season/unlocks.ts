import { PARTS } from '../defs/parts'
import { type Weather } from '../defs/weather'
import { K } from '../career/profile'
import { type Run } from './run'

/** Hidden technology: weirdness is noticed, never scored. Returns names of anything newly unlocked. */
export const checkUnlocks = (run: Run, ctx?: { brokeDown: boolean; pos: number; weather: Weather[] }): string[] => {
  const got: string[] = []
  const grant = (id: string) => { if (K.unlock(id)) got.push(id) }
  const n: Record<string, number> = {}
  for (const p of run.parts) n[p.defId] = (n[p.defId] ?? 0) + 1
  const copies = Math.max(0, ...Object.values(n))
  for (const p of PARTS) {
    const u = p.unlock
    if (!u) continue
    const met = u.kind === 'copies' ? copies >= u.count
      : u.kind === 'money' ? run.money >= u.amount
      : u.kind === 'breakdown' ? !!ctx?.brokeDown
      : !!ctx && ctx.pos === 0 && ctx.weather.includes(u.weather)
    if (met) grant(p.id)
  }
  return got
}
