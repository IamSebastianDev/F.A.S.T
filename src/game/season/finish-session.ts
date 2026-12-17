import { interest } from '../car/crew-perks'
import { PLAYER_ID, QUALI_PRIZE, RACE_PRIZE, RULES } from '../constants'
import { CREW } from '../defs/crew'
import { K } from '../career/profile'
import { sessionMoney } from '../scoring/session-money'
import { discover } from './discover'
import { carOf, kindOf, type Run, type SessionResult, type Summary } from './run'
import { afterLadderRace, inLadder } from './legends'
import { checkUnlocks } from './unlocks'

export const finishSession = (run: Run, r: SessionResult): Run => {
  if (run.stage !== 'session') return run
  const kind = kindOf(run)
  const pos = r.order.indexOf(PLAYER_ID)
  const lines: Summary['lines'] = []
  lines.push({ label: `P${pos + 1} prize`, amount: (kind === 'RACE' ? RACE_PRIZE : QUALI_PRIZE)[pos] })
  // Every lap without a misplayed card pays a little extra.
  if (r.flawlessLaps > 0) lines.push({ label: `Flawless laps ×${r.flawlessLaps}`, amount: r.flawlessLaps * RULES.flawlessLap })
  for (const m of sessionMoney(carOf(run))) lines.push({ label: m.label, amount: m.amount })
  const earned = interest(run.money, run.crew)
  if (earned > 0) lines.push({ label: `Interest ($1 per $${RULES.interestPer})`, amount: earned })

  // Cash traits and defects reveal themselves on the payslip.
  let next: Run = run
  for (const m of sessionMoney(carOf(run))) if (m.ref) next = discover(next, m.ref)

  let money = Math.max(0, run.money + lines.reduce((a, l) => a + l.amount, 0))
  const quit: string[] = []
  let eliminated: string | null = null
  let alive = run.alive
  let outcome: Summary['outcome'] = 'continue'
  // A new round starts from its own grid.
  let ladderOrder: string[] | null = null
  if (kind === 'RACE') {
    for (const id of run.crew) {
      if (money >= CREW[id].salary) { money -= CREW[id].salary; lines.push({ label: `${CREW[id].name} salary`, amount: -CREW[id].salary }) }
      else quit.push(id)
    }
    eliminated = r.order[r.order.length - 1]
    if (inLadder(run)) {
      const next = afterLadderRace(run, eliminated === PLAYER_ID)
      outcome = next.outcome
      alive = next.alive
      ladderOrder = next.lastOrder
    } else {
      if (eliminated === PLAYER_ID) outcome = 'over'
      else {
        alive = alive.filter((i) => i !== eliminated)
        if (!alive.length) { outcome = 'champion'; K.addTitle() }
      }
      K.setBest(outcome === 'champion' ? run.weekend + 1 : run.weekend)
    }
  }
  next = { ...next, money, alive, crew: next.crew.filter((c) => !quit.includes(c)) }
  const unlocked = checkUnlocks(next, { brokeDown: kind === 'RACE' && r.condition <= 0, pos, weather: r.weather })
  return {
    ...next,
    stage: 'results',
    lastOrder: ladderOrder ?? r.order,
    refPace: r.avgPace || run.refPace,
    summary: { kind, order: r.order, totals: r.totals, grid: run.lastOrder.filter((id) => r.order.includes(id)), pos, lines, total: money - run.money, eliminated, quit, unlocked, outcome },
  }
}
