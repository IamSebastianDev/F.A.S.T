import { PLAYER_ID } from '../player-id'
import { CARD } from '../defs/card'
import { inLadder } from '../season/in-ladder'
import { kindOf } from '../season/kind-of'
import { type Run } from '../season/run'
import { type SessionResult } from '../season/session-result'
import { trackOf } from '../season/track-of'
import { type CardUse } from './card-use'
import { type Stats } from './stats'

const PODIUM = 3

/** What a finished session adds to the counts. `run` is the car as it was on track; `lines` is its payslip. */
export const sessionStats = (run: Run, r: SessionResult, lines: { amount: number }[]): Partial<Stats> => {
  const race = kindOf(run) === 'RACE'
  const pos = r.order.indexOf(PLAYER_ID)
  // In a duel, and for whoever is knocked out, only a win counts as a podium.
  const podium = pos === 0 || (pos < PODIUM && !inLadder(run) && pos < r.order.length - 1)

  const cards: Record<string, CardUse> = {}
  let bestSection: Stats['bestSection'] = null
  for (const { card, match, pace } of r.plays) {
    const id = CARD[card].base ?? card
    const use = cards[id] ?? { plays: 0, fits: 0, best: 0 }
    cards[id] = { plays: use.plays + 1, fits: use.fits + (match ? 1 : 0), best: Math.max(use.best, pace) }
    if (pace > (bestSection?.pace ?? -1)) bestSection = { pace, card: id, track: trackOf(run).id }
  }

  return {
    sessions: 1,
    races: race ? 1 : 0,
    wins: race && pos === 0 ? 1 : 0,
    podiums: race && podium ? 1 : 0,
    sections: r.plays.length,
    fits: r.plays.filter((p) => p.match).length,
    flawlessLaps: r.flawlessLaps,
    breakdowns: r.condition <= 0 ? 1 : 0,
    earned: lines.reduce((n, l) => n + Math.max(0, l.amount), 0),
    spent: lines.reduce((n, l) => n + Math.max(0, -l.amount), 0),
    bestSection,
    cards,
    parts: Object.fromEntries(run.parts.map((p) => [p.defId, 1])),
    crew: Object.fromEntries(run.crew.map((id) => [id, 1])),
  }
}
