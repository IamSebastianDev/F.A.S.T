// Balance probe: `bun scripts/sim.ts` — a greedy bot plays seasons with no commands.
import { PART, PLAYER_ID, RIVALS, TRACK, QUALI_PRIZE, RACE_PRIZE, WEEKENDS } from '../src/game/data'
import { buildSchedule, createSession, orderOf, partSlots, resolveLap, rollShop, sessionMoney, aiChoose, type PartInstance, type SessionKind } from '../src/game/engine'

const RUNS = 400
const reached = Array(WEEKENDS + 2).fill(0)
const paceLog: number[][] = Array.from({ length: WEEKENDS }, () => [])
const aiLog: number[][] = Array.from({ length: WEEKENDS }, () => [])

for (let r = 0; r < RUNS; r++) {
  const schedule = buildSchedule()
  let money = 10
  let parts: PartInstance[] = []
  let alive = RIVALS.map((d) => d.id)
  let order = [...alive, PLAYER_ID]
  let ref = 150
  let out = false
  for (let w = 1; w <= WEEKENDS && !out; w++) {
    const wk = schedule[w - 1]
    const track = TRACK[wk.trackId]
    for (const kind of ['Q1', 'Q2', 'RACE'] as SessionKind[]) {
      // shop: buy the priciest affordable part while keeping a little cash; replace the cheapest when full
      const shop = rollShop(w, [], () => false)
      for (const offer of shop.parts.filter(Boolean).sort((a, b) => PART[b!.defId].cost - PART[a!.defId].cost)) {
        const cost = PART[offer!.defId].cost
        if (money < cost) continue
        if (parts.length >= partSlots([])) {
          const cheapest = [...parts].sort((a, b) => PART[a.defId].cost - PART[b.defId].cost)[0]
          if (PART[cheapest.defId].cost >= cost) continue
          parts = parts.filter((p) => p !== cheapest)
        }
        money -= cost
        parts.push(offer!)
      }
      let s = createSession(kind, wk.weather[kind], alive, order, ref)
      while (s.lap <= s.laps) {
        const res = resolveLap(s, { parts, crew: [], money }, track, w, null, kind === 'RACE' ? aiChoose(s) : {})
        if (kind === 'RACE') {
          paceLog[w - 1].push(res.score.pace)
          for (const e of res.session.entrants) if (e.id !== PLAYER_ID) aiLog[w - 1].push(e.last)
        }
        s = res.session
      }
      order = orderOf(s)
      const pos = order.indexOf(PLAYER_ID)
      money += Math.min(5, Math.floor(money / 5)) + (kind === 'RACE' ? RACE_PRIZE : QUALI_PRIZE)[pos]
      money += sessionMoney({ parts, crew: [], money }).reduce((a, x) => a + x.amount, 0)
      if (kind === 'Q2') ref = s.entrants.reduce((a, e) => a + e.total, 0) / s.entrants.length / s.laps
      if (kind === 'RACE') {
        const last = order[order.length - 1]
        if (last === PLAYER_ID) { out = true; reached[w]++ } else alive = alive.filter((i) => i !== last)
      }
    }
  }
  if (!out) reached[WEEKENDS + 1]++
}
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)
console.log('wk  bot-pace  rival-pace')
for (let w = 0; w < WEEKENDS; w++) console.log(String(w + 1).padEnd(4), String(avg(paceLog[w])).padEnd(9), avg(aiLog[w]))
console.log('eliminated in weekend:', reached.slice(1, WEEKENDS + 1).map((n) => `${Math.round((n / RUNS) * 100)}%`).join(' '), '| champion:', `${Math.round((reached[WEEKENDS + 1] / RUNS) * 100)}%`)
