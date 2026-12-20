import { tuningPrice } from '../car/tuning-price'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

/** Buy the modifier on offer for a fitted part. It replaces the one the part had. */
export const tunePart = (run: Run, uid: string): Run | null => {
  const mod = run.shop.tuning
  const part = run.parts.find((p) => p.uid === uid)
  if (!mod || !part || part.mod === mod) return null
  const price = tuningPrice(mod, run.perks)
  if (run.money < price) return null
  return {
    ...run,
    stats: countStats(run.stats, { spent: price }),
    money: run.money - price,
    parts: run.parts.map((p) => (p === part ? { ...p, mod } : p)),
    shop: { ...run.shop, tuning: null },
  }
}
