import { K } from '../career/k'
import { type Run } from './run'
import { seeded } from '../session/seeded'
import { rollShop } from './roll-shop'

export const reroll = (run: Run): Run | null => {
  if (run.money < run.shop.reroll) return null
  return { ...run, money: run.money - run.shop.reroll, shop: rollShop(run.weekend, run.crew, K.isUnlocked, run.shop.reroll + 1, seeded(run.seed, 'reroll', run.weekend, run.sessionIdx, run.shop.reroll)) }
}
