import { type CardUse } from './card-use'
import { type Stats } from './stats'

const mergeBy = <T>(a: Record<string, T>, b: Record<string, T>, join: (x: T, y: T) => T): Record<string, T> => {
  const out = { ...a }
  for (const [id, v] of Object.entries(b)) out[id] = id in out ? join(out[id], v) : v
  return out
}
const sum = (x: number, y: number) => x + y
const joinUse = (x: CardUse, y: CardUse): CardUse => ({ plays: x.plays + y.plays, fits: x.fits + y.fits, best: Math.max(x.best, y.best) })

/** Two counts as one: totals add up, bests keep the better. */
export const mergeStats = (a: Stats, b: Stats): Stats => ({
  sessions: a.sessions + b.sessions,
  races: a.races + b.races,
  wins: a.wins + b.wins,
  podiums: a.podiums + b.podiums,
  sections: a.sections + b.sections,
  fits: a.fits + b.fits,
  flawlessLaps: a.flawlessLaps + b.flawlessLaps,
  breakdowns: a.breakdowns + b.breakdowns,
  earned: a.earned + b.earned,
  spent: a.spent + b.spent,
  restocks: a.restocks + b.restocks,
  partsBought: a.partsBought + b.partsBought,
  partsSold: a.partsSold + b.partsSold,
  partsUpgraded: a.partsUpgraded + b.partsUpgraded,
  partsBroken: a.partsBroken + b.partsBroken,
  partsSaved: a.partsSaved + b.partsSaved,
  cardsBought: a.cardsBought + b.cardsBought,
  crewHired: a.crewHired + b.crewHired,
  bestSection: (b.bestSection?.pace ?? -1) > (a.bestSection?.pace ?? -1) ? b.bestSection : a.bestSection,
  cards: mergeBy(a.cards, b.cards, joinUse),
  parts: mergeBy(a.parts, b.parts, sum),
  crew: mergeBy(a.crew, b.crew, sum),
})
