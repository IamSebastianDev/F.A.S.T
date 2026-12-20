import { handSize } from '../../src/game/car/hand-size'
import { PLAYER_ID } from '../../src/game/player-id'
import { carOf } from '../../src/game/season/car-of'
import { kindOf } from '../../src/game/season/kind-of'
import { type Run } from '../../src/game/season/run'
import { type SessionResult } from '../../src/game/season/session-result'
import { trackOf } from '../../src/game/season/track-of'
import { weatherOf } from '../../src/game/season/weather-of'
import { aiChoose } from '../../src/game/session/ai-choose'
import { bestCard } from '../../src/game/session/best-card'
import { createSession } from '../../src/game/session/create-session'
import { drawHand } from '../../src/game/session/draw-hand'
import { isOver } from '../../src/game/session/is-over'
import { orderOf } from '../../src/game/session/order-of'
import { resolveSection } from '../../src/game/session/resolve-section'
import { seeded } from '../../src/game/session/seeded'
import { shuffle } from '../../src/game/session/shuffle'
import { cellOf, planLap } from './plan-lap'

/** Drive one session on the game's own random streams. With `ahead`, cards are planned over the lap; otherwise the strongest one goes first. */
export const drive = (run: Run, ahead: boolean): SessionResult => {
  const stream = (purpose: string) => seeded(run.seed, run.weekend, run.sessionIdx, purpose)
  const deckRng = stream('deck')
  const pickRng = stream('picks')
  const paceRng = stream('pace')
  const car = carOf(run)
  let s = createSession(kindOf(run), weatherOf(run), trackOf(run).sections, run.alive, run.lastOrder, run.refPace, run.stacks)
  let pile = shuffle(run.deck, deckRng)
  let hand: string[] = []
  let misses = 0
  let lapMissed = false
  let flawlessLaps = 0
  let ledAll = true
  const plays: SessionResult['plays'] = []

  const choose = () => {
    const pos = orderOf(s).indexOf(PLAYER_ID) + 1
    const weather = s.weather[s.lap - 1]
    if (!ahead) return bestCard(hand, s.sections[s.sec], pos === 1, weather, run.perks)
    const at = { weather, lap: s.lap, laps: s.laps, sections: s.sections, pos, field: s.entrants.length, condition: s.condition }
    const cells = s.sections.slice(s.sec).map((_, k) => cellOf({ ...car, stacks: s.stacks }, { ...at, sec: s.sec + k, streak: s.streak + k }))
    const perLap = (cells.reduce((sum, c) => sum + c.pace * 1.5, 0) / cells.length) * s.sections.length
    return planLap(cells, hand, s.condition, pos === 1, perLap * (s.laps - s.lap)).card
  }

  while (!isOver(s)) {
    if (s.sec === 0) ({ hand, pile } = drawHand(pile, run.deck, handSize(run.crew), deckRng))
    const i = choose()
    const res = resolveSection(s, car, run.weekend, hand[i], aiChoose(s, pickRng), paceRng)
    plays.push({ card: hand[i], match: res.score.match, pace: res.score.pace })
    hand = hand.filter((_, k) => k !== i)
    if (!res.score.match) {
      misses++
      lapMissed = true
    }
    s = res.session
    if (orderOf(s)[0] !== PLAYER_ID) ledAll = false
    if (s.sec === 0 || isOver(s)) {
      if (!lapMissed) flawlessLaps++
      lapMissed = false
    }
  }
  return {
    order: orderOf(s),
    totals: Object.fromEntries(s.entrants.map((e) => [e.id, e.total])),
    condition: s.condition,
    weather: s.weather,
    avgPace: s.entrants.reduce((a, e) => a + e.total, 0) / s.entrants.length / (s.laps * s.sections.length),
    misses,
    flawlessLaps,
    plays,
    ledAll,
    overtakes: s.overtakes,
    stacks: s.stacks,
  }
}
