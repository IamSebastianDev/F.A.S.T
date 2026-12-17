import { RULES } from '../rules'
import { type Run } from './run'
import { roundOf } from './round-of'
import { roundStart } from './round-start'

/** After a race in the ladder: the next round's legend, or the end of it. Winning round n means n legends beaten. */
export const afterLadderRace = (run: Run, lost: boolean): Pick<Run, 'alive' | 'lastOrder'> & { outcome: 'continue' | 'over' | 'legend' } => {
  const round = roundOf(run)
  if (lost) return { outcome: 'over', alive: run.alive, lastOrder: run.lastOrder }
  if (round >= RULES.legends.rounds) return { outcome: 'legend', alive: [], lastOrder: run.lastOrder }
  return { outcome: 'continue', ...roundStart(run.legends![round]) }
}
