import { CREW_SLOTS } from '../crew-slots'
import { CREW } from '../defs/crew'
import { revealAll } from './reveal-all'
import { type Run } from './run'

export const buyCrew = (run: Run): Run | null => {
  const id = run.shop.crew
  if (!id || run.money < CREW[id].cost || run.crew.length >= CREW_SLOTS) return null
  const crew = [...run.crew, id]
  return { ...run, money: run.money - CREW[id].cost, crew, parts: CREW[id].reveal ? revealAll(run.parts) : run.parts, shop: { ...run.shop, crew: null } }
}
