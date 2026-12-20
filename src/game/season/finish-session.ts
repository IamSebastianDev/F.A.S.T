import { growStacks } from '../car/grow-stacks'
import { interest } from '../car/interest'
import { perkWith } from '../car/perk-with'
import { PLAYER_ID } from '../player-id'
import { PRIZE } from '../prize'
import { RULES } from '../rules'
import { CREW } from '../defs/crew'
import { type Profile } from '../career/profile'
import { profileChanges } from '../career/profile-changes'
import { sessionMoney } from '../scoring/session-money'
import { countStats } from '../stats/count-stats'
import { sessionStats } from '../stats/session-stats'
import { discover } from './discover'
import { carOf } from './car-of'
import { kindOf } from './kind-of'
import { type Run } from './run'
import { type SessionResult } from './session-result'
import { type Summary } from './summary'
import { afterLadderRace } from './after-ladder-race'
import { inLadder } from './in-ladder'
import { roundOf } from './round-of'
import { checkUnlocks } from './unlocks'

/**
 * A session is over: pay it out, settle the race, and move to its results. Pure: the career's profile comes in and
 * the changed one goes out with the run, for the state layer to store together.
 */
export const finishSession = (run: Run, r: SessionResult, profile: Profile): { run: Run; profile: Profile } => {
  if (run.stage !== 'session') return { run, profile }
  const kind = kindOf(run)
  const pos = r.order.indexOf(PLAYER_ID)
  const lines: Summary['lines'] = []
  lines.push({ label: `P${pos + 1} prize`, amount: (kind === 'RACE' ? PRIZE.RACE : PRIZE.QUALI)[pos] })
  // Every lap without a misplayed card pays a little extra.
  if (r.flawlessLaps > 0) lines.push({ label: `Flawless laps ×${r.flawlessLaps}`, amount: r.flawlessLaps * RULES.flawlessLap })
  const cash = sessionMoney(carOf(run))
  for (const m of cash) lines.push({ label: m.label, amount: m.amount })
  const show = perkWith(run.perks, 'overtakeCash')?.overtakeCash ?? 0
  if (show && r.overtakes) lines.push({ label: `Showman ×${r.overtakes}`, amount: show * r.overtakes })
  const earned = interest(run.money, run.crew)
  if (earned > 0) lines.push({ label: `Interest ($1 per $${RULES.interestPer})`, amount: earned })

  // Cash traits and defects reveal themselves on the payslip.
  let next: Run = run
  let known = profile
  for (const m of cash) {
    if (!m.ref) continue
    const found = discover(next, known, m.ref)
    next = found.run
    known = found.profile
  }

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
      const after = afterLadderRace(run, eliminated === PLAYER_ID)
      outcome = after.outcome
      alive = after.alive
      ladderOrder = after.lastOrder
      if (eliminated !== PLAYER_ID) known = profileChanges.legends(known, roundOf(run))
    } else {
      if (eliminated === PLAYER_ID) outcome = 'over'
      else {
        alive = alive.filter((i) => i !== eliminated)
        if (!alive.length) {
          outcome = 'champion'
          known = profileChanges.title(known)
        }
      }
      known = profileChanges.best(known, outcome === 'champion' ? run.weekend + 1 : run.weekend)
    }
  }
  // A crew member who quits can take bays with them. The parts in those bays stay, in overflow bays (shell/build-row.nord).
  const stats = countStats(run.stats, sessionStats(run, r, lines))
  const survived = kind === 'RACE' && outcome !== 'over'
  const crew = next.crew.filter((c) => !quit.includes(c))
  const stacks = growStacks(crew, r.stacks, survived ? 'race' : '')
  next = { ...next, money, alive, stats, crew, stacks }
  const { unlocked, profile: settled } = checkUnlocks(next, known, { brokeDown: kind === 'RACE' && r.condition <= 0, pos, weather: r.weather })
  const done: Run = {
    ...next,
    stage: 'results',
    lastOrder: ladderOrder ?? r.order,
    refPace: r.avgPace || run.refPace,
    summary: { kind, order: r.order, totals: r.totals, grid: run.lastOrder.filter((id) => r.order.includes(id)), pos, lines, total: money - run.money, eliminated, quit, unlocked, outcome },
  }
  // The season is over for good: its counts join the career. A champion keeps theirs, to take to the legends.
  const ended = outcome === 'over' || outcome === 'legend'
  return { run: done, profile: ended ? profileChanges.stats(settled, stats) : settled }
}
