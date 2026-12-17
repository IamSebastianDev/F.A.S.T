import { PLAYER_ID } from '../player-id'
import { RULES } from '../rules'
import { STARTER_DECK } from '../starter-deck'
import { RIVALS } from '../defs/rivals'
import { K } from '../career/k'
import { buildSchedule } from './build-schedule'
import { rollShop } from './roll-shop'
import { newSeed } from '../session/new-seed'
import { type Run } from './run'

export const newRun = (): Run => {
  const alive = RIVALS.map((d) => d.id)
  return {
    weekend: 1, sessionIdx: 0, stage: 'overview', money: RULES.startMoney, parts: [], crew: [], deck: [...STARTER_DECK],
    alive, schedule: buildSchedule(), shop: rollShop(1, [], K.isUnlocked), lastOrder: [...alive].reverse().concat(PLAYER_ID),
    refPace: RULES.startPace, summary: null, seed: newSeed(),
  }
}
