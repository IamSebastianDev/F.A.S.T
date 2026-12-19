import { PERKS } from '../defs/perks'
import { RULES } from '../rules'
import { seeded } from '../session/seeded'
import { shuffle } from '../session/shuffle'
import { type Run } from './run'

/** The perks to choose from before a weekend: drawn from the season's seed, never one the driver already has. */
export const perkOffers = (run: Run): string[] =>
  shuffle(PERKS.map((p) => p.id), seeded(run.seed, 'perks', run.weekend)).filter((id) => !run.perks.includes(id)).slice(0, RULES.perkChoices)
