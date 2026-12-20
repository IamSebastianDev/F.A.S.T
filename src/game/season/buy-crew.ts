import { CREW_SLOTS } from '../crew-slots'
import { CREW } from '../defs/crew'
import { revealAll } from './reveal-all'
import { countStats } from '../stats/count-stats'
import { type Run } from './run'

export const buyCrew = (run: Run): Run | null => {
  const id = run.shop.crew
  if (!id || run.money < CREW[id].cost || run.crew.length >= CREW_SLOTS) return null
  const crew = [...run.crew, id]
  const stats = countStats(run.stats, { crewHired: 1, spent: CREW[id].cost })
  return { ...run, stats, money: run.money - CREW[id].cost, crew, stacks: { ...run.stacks, [id]: 0 }, parts: CREW[id].reveal ? revealAll(run.parts) : run.parts, shop: { ...run.shop, crew: null } }
}
