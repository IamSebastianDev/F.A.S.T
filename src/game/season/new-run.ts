import { PLAYER_ID } from '../player-id'
import { RULES } from '../rules'
import { STARTER_DECK } from '../starter-deck'
import { RIVALS } from '../defs/rivals'
import { K } from '../career/k'
import { buildSchedule } from './build-schedule'
import { rollShop } from './roll-shop'
import { seeded } from '../session/seeded'
import { type CarLook } from '../defs/car-look'
import { blankStats } from '../stats/blank-stats'
import { type Run } from './run'

/** A fresh season from its seed, with the player's car. */
export const newRun = (seed: number, car: CarLook): Run => {
  const alive = RIVALS.map((d) => d.id)
  return {
    weekend: 1, sessionIdx: 0, stage: 'overview', money: RULES.startMoney, racePoints: 0, perks: [], wrenchUsed: 0, parts: [], crew: [], deck: [...STARTER_DECK],
    alive, schedule: buildSchedule(seeded(seed, 'schedule')), shop: rollShop(1, { crew: [], parts: [] }, K.isUnlocked, RULES.rerollCost, seeded(seed, 'shop', 1, 0)),
    lastOrder: [...alive].reverse().concat(PLAYER_ID), refPace: RULES.startPace, summary: null, seed, car, stats: blankStats(),
  }
}
