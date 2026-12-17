// The legends: after the title, seven duels against challengers drawn from twenty, one per round.
// Each round is a full weekend (Q1, Q2, race) against one legend; lose a race and the run is over.
import { PLAYER_ID, RULES, WEEKENDS } from '../constants'
import { LEGEND, LEGENDS, type LegendDef } from '../defs/legends'
import { K } from '../career/profile'
import { shuffle } from '../session/hand'
import { seeded } from '../session/rng'
import { type Run } from './run'
import { ladderSchedule } from './schedule'
import { rollShop } from './shop'

/** True once the player has taken on the legends. */
export const inLadder = (run: Run) => !!run.legends

/** The round of the ladder, 1 to 7; 0 during the season. */
export const roundOf = (run: Run) => (inLadder(run) ? run.weekend - WEEKENDS : 0)

/** Where the run stands, for the top bars: the weekend of the season, or the round of the ladder. */
export const stepLabel = (run: Run) => (inLadder(run) ? `Legend ${roundOf(run)}/${RULES.legends.rounds}` : `Weekend ${run.weekend}/${WEEKENDS}`)

/** The legend this round is against. */
export const legendOf = (run: Run): LegendDef | null => (inLadder(run) ? LEGEND[run.legends![roundOf(run) - 1]] : null)

/** A round starts from a two-car grid with the legend ahead. */
const roundStart = (legend: string): Pick<Run, 'alive' | 'lastOrder'> => ({ alive: [legend], lastOrder: [legend, PLAYER_ID] })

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
    shop: rollShop(weekend, run.crew, K.isUnlocked),
    ...roundStart(legends[0]),
  }
}

/** After a race in the ladder: the next round's legend, or the end of it. */
export const afterLadderRace = (run: Run, lost: boolean): Pick<Run, 'alive' | 'lastOrder'> & { outcome: 'continue' | 'over' | 'legend' } => {
  const round = roundOf(run)
  if (lost) return { outcome: 'over', alive: run.alive, lastOrder: run.lastOrder }
  K.beatLegends(round)
  if (round >= RULES.legends.rounds) return { outcome: 'legend', alive: [], lastOrder: run.lastOrder }
  return { outcome: 'continue', ...roundStart(run.legends![round]) }
}
