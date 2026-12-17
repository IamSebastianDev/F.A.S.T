import { PART } from '../defs/part'
import { PARTS } from '../defs/parts'
import { type Weather } from '../defs/weather-type'
import { type Profile } from '../career/profile'
import { profileChanges } from '../career/profile-changes'
import { type Run } from './run'

/** Hidden technology: weirdness is noticed, never scored. Returns what is newly unlocked, and the profile with it. */
export const checkUnlocks = (run: Run, profile: Profile, ctx?: { brokeDown: boolean; pos: number; weather: Weather[] }): { unlocked: string[]; profile: Profile } => {
  const got: string[] = []
  let next = profile
  const grant = (id: string) => {
    if (next.unlocked.includes(id)) return
    next = profileChanges.unlock(next, id)
    got.push(id)
  }
  const n: Record<string, number> = {}
  for (const p of run.parts) n[PART[p.defId].category] = (n[PART[p.defId].category] ?? 0) + 1
  const ofOneCategory = Math.max(0, ...Object.values(n))
  for (const p of PARTS) {
    const u = p.unlock
    if (!u) continue
    const met = u.kind === 'category' ? ofOneCategory >= u.count
      : u.kind === 'money' ? run.money >= u.amount
      : u.kind === 'breakdown' ? !!ctx?.brokeDown
      : !!ctx && ctx.pos === 0 && ctx.weather.includes(u.weather)
    if (met) grant(p.id)
  }
  return { unlocked: got, profile: next }
}
