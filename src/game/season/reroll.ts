import { K } from '../career/k'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'
import { seeded } from '../session/seeded'
import { rollShop } from './roll-shop'

export const reroll = (run: Run): Run | null => {
  if (run.money < run.shop.reroll) return null
  const stats = countStats(run.stats, { restocks: 1, spent: run.shop.reroll })
  return { ...run, stats, money: run.money - run.shop.reroll, shop: rollShop(run.weekend, run, K.isUnlocked, run.shop.reroll + 1, seeded(run.seed, 'reroll', run.weekend, run.sessionIdx, run.shop.reroll), true) }
}
