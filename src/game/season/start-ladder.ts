// The legends: after the title, seven duels against challengers drawn from twenty, one per round.
// Each round is a full weekend (Q1, Q2, race) against one legend; lose a race and the run is over.
import { RULES } from '../rules'
import { WEEKENDS } from '../weekends'
import { LEGENDS } from '../defs/legends'
import { K } from '../career/k'
import { shuffle } from '../session/shuffle'
import { seeded } from '../session/seeded'
import { type Run } from './run'
import { ladderSchedule } from './ladder-schedule'
import { rollShop } from './roll-shop'
import { roundStart } from './round-start'

/** Champion → round 1: draw the seven, add their weekends on the tracks not raced this season. */
export const startLadder = (run: Run): Run => {
  const rng = seeded(run.seed, 'legends')
  const legends = shuffle(LEGENDS.map((l) => l.id), rng).slice(0, RULES.legends.rounds)
  const weekend = WEEKENDS + 1
  return {
    ...run,
    legends,
    weekend,
    sessionIdx: 0,
    stage: 'overview',
    summary: null,
    schedule: [...run.schedule, ...ladderSchedule(run.schedule.map((w) => w.trackId), rng)],
    shop: rollShop(weekend, run.crew, K.isUnlocked, RULES.rerollCost, seeded(run.seed, 'shop', weekend, 0)),
    ...roundStart(legends[0]),
  }
}
