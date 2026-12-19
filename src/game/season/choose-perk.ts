import { perkOffers } from './perk-offers'
import { type Run } from './run'

/** Take one of the perks on offer; on to the weekend's overview. */
export const choosePerk = (run: Run, id: string): Run =>
  run.stage === 'perks' && perkOffers(run).includes(id) ? { ...run, perks: [...run.perks, id], stage: 'overview' } : run
