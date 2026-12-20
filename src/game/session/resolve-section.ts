import { type Car } from '../car/car'
import { growStacks } from '../car/grow-stacks'
import { PLAYER_ID } from '../player-id'
import { cardFits } from '../defs/card-fits'
import { CARD } from '../defs/card'
import { SECTION } from '../defs/section'
import { scoreSection } from '../scoring/score-section'
import { type Score } from '../scoring/score'
import { aiPace } from './ai-pace'
import { type Rng } from './rng'
import { type Entrant } from './entrant'
import { orderOf } from './order-of'
import { type Session } from './session'
import { type SectionResult } from './section-result'

export const resolveSection = (s: Session, car: Car, weekend: number, playerCard: string, aiCards: Record<string, string>, rng: Rng): SectionResult => {
  const order = orderOf(s)
  const weather = s.weather[s.lap - 1]
  const section = s.sections[s.sec]
  let score!: Score
  const next: Entrant[] = s.entrants.map((e) => {
    const pos = order.indexOf(e.id) + 1
    if (e.id === PLAYER_ID) {
      score = scoreSection({ ...car, stacks: s.stacks }, {
        weather, lap: s.lap, laps: s.laps, section, perLap: s.sections.length, pos, field: order.length,
        condition: s.condition, card: playerCard, streak: s.streak, sec: s.sec, quali: s.kind !== 'RACE', improvised: s.improvised,
      })
      return { ...e, total: e.total + score.pace, last: score.pace, played: playerCard, matched: score.match, blocked: false }
    }
    const card = aiCards[e.id] ?? SECTION[section].rivalCard
    const pace = aiPace(e.id, weekend, section, card, weather, { kind: s.kind, lap: s.lap, laps: s.laps, leading: pos === 1 }, rng)
    return { ...e, total: e.total + pace, last: pace, played: card, matched: cardFits(card, section), blocked: false }
  })
  // Defend: anyone who started the section behind a defender cannot finish it ahead of them.
  let blockedBy: string | null = null
  const before = Object.fromEntries(s.entrants.map((e) => [e.id, e.total]))
  for (const id of order) {
    const d = next.find((e) => e.id === id)!
    if (!d.played || !CARD[d.played].block) continue
    for (const x of next) {
      if (before[x.id] < before[d.id] && x.total >= d.total) {
        x.total = d.total - 1
        x.blocked = true
        if (x.id === PLAYER_ID) blockedBy = d.id
      }
    }
  }
  const lapEnds = s.sec + 1 >= s.sections.length
  const streak = s.streak + (score.match ? 1 : 0)
  const moved = { ...s, entrants: next }
  const gained = Math.max(0, order.indexOf(PLAYER_ID) - orderOf(moved).indexOf(PLAYER_ID))
  const events = ['section', score.match ? 'fit' : 'miss', ...(lapEnds && streak === s.sections.length ? ['flawless'] : [])]
  return {
    session: {
      ...moved, condition: score.conditionAfter,
      lap: lapEnds ? s.lap + 1 : s.lap, sec: lapEnds ? 0 : s.sec + 1, streak: lapEnds ? 0 : streak,
      improvised: !lapEnds && (s.improvised || score.improvised),
      overtakes: s.overtakes + gained,
      stacks: events.reduce((stacks, event) => growStacks(car.crew, stacks, event), s.stacks),
    },
    score, blockedBy,
  }
}
