// Balance probe: `npm run sim` — a greedy bot plays seasons with the starter deck, always playing the best card in
// hand for each section. It buys the priciest part it can afford, never reorders parts and never buys cards.
// Money, eliminations and unlocks go through the game's own settlement (finishSession and advance).
import { PLAYER_ID } from '../src/game/player-id'
import { STARTER_DECK } from '../src/game/starter-deck'
import { WEEKENDS } from '../src/game/weekends'
import { PART } from '../src/game/defs/part'
import { blankProfile } from '../src/game/career/blank-profile'
import { K } from '../src/game/career/k'
import { type Profile } from '../src/game/career/profile'
import { handSize } from '../src/game/car/hand-size'
import { partSlots } from '../src/game/car/part-slots'
import { advance } from '../src/game/season/advance'
import { finishSession } from '../src/game/season/finish-session'
import { buyPart } from '../src/game/season/buy-part'
import { sellPart } from '../src/game/season/sell-part'
import { kindOf } from '../src/game/season/kind-of'
import { newRun } from '../src/game/season/new-run'
import { type Run } from '../src/game/season/run'
import { type SessionResult } from '../src/game/season/session-result'
import { trackOf } from '../src/game/season/track-of'
import { weatherOf } from '../src/game/season/weather-of'
import { aiChoose } from '../src/game/session/ai-choose'
import { bestCard } from '../src/game/session/best-card'
import { drawHand } from '../src/game/session/draw-hand'
import { shuffle } from '../src/game/session/shuffle'
import { seeded } from '../src/game/session/seeded'
import { DEFAULT_CAR } from '../src/game/defs/default-car'
import { resolveSection } from '../src/game/session/resolve-section'
import { createSession } from '../src/game/session/create-session'
import { isOver } from '../src/game/session/is-over'
import { orderOf } from '../src/game/session/order-of'

const RUNS = 400
const reached = Array(WEEKENDS + 2).fill(0)
const paceLog: number[][] = Array.from({ length: WEEKENDS }, () => [])
const aiLog: number[][] = Array.from({ length: WEEKENDS }, () => [])
const posLog: number[][] = Array.from({ length: WEEKENDS }, () => [])

/** Buy the priciest affordable part; when the bays are full, swap out the cheapest if the new one costs more. */
const shop = (run: Run): Run => {
  let r = run
  const offers = r.shop.parts.map((p, i) => ({ p, i })).filter((o) => o.p).sort((a, b) => PART[b.p!.defId].cost - PART[a.p!.defId].cost)
  for (const { p, i } of offers) {
    const cost = PART[p!.defId].cost
    if (r.money < cost) continue
    if (r.parts.length >= partSlots(r.crew)) {
      const cheapest = [...r.parts].sort((a, b) => PART[a.defId].cost - PART[b.defId].cost)[0]
      if (PART[cheapest.defId].cost >= cost) continue
      r = sellPart(r, cheapest.uid)
    }
    r = buyPart(r, i) ?? r
  }
  return r
}

/** Drive one session with the best card in hand each section; returns what the game's settlement needs. */
const drive = (run: Run) => {
  const kind = kindOf(run)
  // The same streams the game uses, so a seed replays the same session.
  const stream = (purpose: string) => seeded(run.seed, run.weekend, run.sessionIdx, purpose)
  const deckRng = stream('deck')
  const pickRng = stream('picks')
  const paceRng = stream('pace')
  let s = createSession(kind, weatherOf(run), trackOf(run).sections, run.alive, run.lastOrder, run.refPace)
  let pile = shuffle(STARTER_DECK, deckRng)
  let hand: string[] = []
  let misses = 0
  let lapMissed = false
  let flawlessLaps = 0
  let ledAll = true
  const plays: SessionResult['plays'] = []
  while (!isOver(s)) {
    if (s.sec === 0) ({ hand, pile } = drawHand(pile, STARTER_DECK, handSize(run.crew), deckRng))
    const i = bestCard(hand, s.sections[s.sec], orderOf(s)[0] === PLAYER_ID, s.weather[s.lap - 1])
    const res = resolveSection(s, { parts: run.parts, crew: run.crew, money: run.money }, run.weekend, hand[i], aiChoose(s, pickRng), paceRng)
    plays.push({ card: hand[i], match: res.score.match, pace: res.score.pace })
    hand = hand.filter((_, k) => k !== i)
    if (!res.score.match) {
      misses++
      lapMissed = true
    }
    if (kind === 'RACE') {
      paceLog[run.weekend - 1].push(res.score.pace)
      for (const e of res.session.entrants) if (e.id !== PLAYER_ID) aiLog[run.weekend - 1].push(e.last)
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
  }
}

for (let n = 0; n < RUNS; n++) {
  let profile: Profile = blankProfile()
  K.use(profile)
  // Run n plays seed n: the whole batch is repeatable.
  let run = newRun(n, DEFAULT_CAR)
  while (run.stage !== 'over' && run.stage !== 'champion') {
    run = shop({ ...run, stage: 'shop' })
    const result = drive(run)
    const settled = finishSession({ ...run, stage: 'session' }, result, profile)
    profile = settled.profile
    K.use(profile)
    run = settled.run
    if (kindOf(run) === 'RACE') posLog[run.weekend - 1].push(result.order.indexOf(PLAYER_ID) + 1)
    if (run.summary?.outcome === 'over') reached[run.weekend]++
    run = advance(run)
  }
  if (run.stage === 'champion') reached[WEEKENDS + 1]++
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0)
console.log('wk  bot-pace  rival-pace  avg-finish')
for (let w = 0; w < WEEKENDS; w++) console.log(String(w + 1).padEnd(4), String(avg(paceLog[w])).padEnd(9), String(avg(aiLog[w])).padEnd(11), avg(posLog[w]))
console.log('eliminated in weekend:', reached.slice(1, WEEKENDS + 1).map((x) => `${Math.round((x / RUNS) * 100)}%`).join(' '), '| champion:', `${Math.round((reached[WEEKENDS + 1] / RUNS) * 100)}%`)
