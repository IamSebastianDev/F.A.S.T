import { partSlots } from '../car/part-slots'
import { reveals } from '../car/reveals'
import { partPrice } from '../car/part-price'
import { K } from '../career/k'
import { revealAll } from './reveal-all'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

export const buyPart = (run: Run, i: number, at?: number): Run | null => {
  const offer = run.shop.parts[i]
  if (!offer || run.money < partPrice(offer) || run.parts.length >= partSlots({ crew: run.crew, parts: [...run.parts, offer] })) return null
  K.see(offer.defId)
  let parts = [...run.parts]
  parts.splice(Math.min(at ?? parts.length, parts.length), 0, offer)
  if (reveals(run.crew)) parts = revealAll(parts)
  const stats = countStats(run.stats, { partsBought: 1, spent: partPrice(offer) })
  return { ...run, stats, money: run.money - partPrice(offer), parts, shop: { ...run.shop, parts: run.shop.parts.map((p, k) => (k === i ? null : p)) } }
}
