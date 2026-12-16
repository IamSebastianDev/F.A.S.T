import { COMMAND, CREW, PART, PLAYER_ID, QUALI_PRIZE, RACE_PRIZE, RIVALS, TRACK, type TrackDef, type Weather } from './data'
import {
  CREW_SLOTS, buildSchedule, commandSlots, interestCap, partSlots, rollShop, sellValue, sessionMoney,
  type PartInstance, type SessionKind, type Shop, type TraitRef, type Weekend,
} from './engine'
import { K } from './knowledge'

export const SESSIONS: SessionKind[] = ['Q1', 'Q2', 'RACE']
export type Stage = 'shop' | 'session' | 'results' | 'over' | 'champion'

export interface Summary {
  kind: SessionKind
  order: string[]
  pos: number
  lines: { label: string; amount: number }[]
  total: number
  eliminated: string | null
  quit: string[]
  unlocked: string[]
  outcome: 'continue' | 'over' | 'champion'
}

export interface Run {
  weekend: number
  sessionIdx: number
  stage: Stage
  money: number
  parts: PartInstance[]
  crew: string[]
  commands: string[]
  alive: string[]
  schedule: Weekend[]
  shop: Shop
  lastOrder: string[]
  refPace: number
  summary: Summary | null
}

export interface SessionResult { order: string[]; condition: number; hand: string[]; avgLap: number; weather: Weather[] }

export const kindOf = (run: Run): SessionKind => SESSIONS[run.sessionIdx]
export const trackOf = (run: Run): TrackDef => TRACK[run.schedule[run.weekend - 1].trackId]
export const weatherOf = (run: Run, kind: SessionKind = kindOf(run)): Weather[] => run.schedule[run.weekend - 1].weather[kind]
export const carOf = (run: Run) => ({ parts: run.parts, crew: run.crew, money: run.money })

export function newRun(): Run {
  const alive = RIVALS.map((d) => d.id)
  return {
    weekend: 1, sessionIdx: 0, stage: 'shop', money: 10, parts: [], crew: [], commands: ['push'],
    alive, schedule: buildSchedule(), shop: rollShop(1, [], K.isUnlocked), lastOrder: [...alive].reverse().concat(PLAYER_ID),
    refPace: 150, summary: null,
  }
}

/** Is this trait visible to the player right now? */
export function knownIn(run: Run) {
  const engineer = run.crew.includes('engineer')
  const all = [...run.parts, ...run.shop.parts.filter((p): p is PartInstance => !!p)]
  return (ref: TraitRef): boolean => {
    if (engineer) return true
    const inst = all.find((p) => p.uid === ref.uid)
    if (!inst) return false
    return ref.trait === 'defect' ? inst.defectKnown : K.knows(inst.defId, ref.trait)
  }
}

function revealAll(parts: PartInstance[]): PartInstance[] {
  return parts.map((p) => {
    PART[p.defId].traits.forEach((_, i) => K.learn(p.defId, i))
    return { ...p, defectKnown: true }
  })
}

export function discover(run: Run, ref: TraitRef): Run {
  const inst = run.parts.find((p) => p.uid === ref.uid)
  if (!inst) return run
  if (ref.trait === 'defect') return { ...run, parts: run.parts.map((p) => (p === inst ? { ...p, defectKnown: true } : p)) }
  K.learn(inst.defId, ref.trait)
  return { ...run, parts: [...run.parts] }
}

/** Hidden technology: weirdness is noticed, never scored. Returns names of anything newly unlocked. */
export function checkUnlocks(run: Run, ctx?: { brokeDown: boolean; pos: number; weather: Weather[] }): string[] {
  const got: string[] = []
  const grant = (id: string) => { if (K.unlock(id)) got.push(id) }
  const n: Record<string, number> = {}
  for (const p of run.parts) n[p.defId] = (n[p.defId] ?? 0) + 1
  if (Object.values(n).some((c) => c >= 3)) grant('hive')
  if (run.money >= 30) grant('piggy')
  if (ctx?.brokeDown) grant('glass')
  if (ctx && ctx.pos === 0 && ctx.weather.includes('storm')) grant('chaser')
  return got
}

// ───────────────────────── Shop actions (return null when not allowed) ─────────────────────────
export function buyPart(run: Run, i: number, at?: number): Run | null {
  const offer = run.shop.parts[i]
  if (!offer || run.money < PART[offer.defId].cost || run.parts.length >= partSlots(run.crew)) return null
  K.see(offer.defId)
  let parts = [...run.parts]
  parts.splice(Math.min(at ?? parts.length, parts.length), 0, offer)
  if (run.crew.includes('engineer')) parts = revealAll(parts)
  return { ...run, money: run.money - PART[offer.defId].cost, parts, shop: { ...run.shop, parts: run.shop.parts.map((p, k) => (k === i ? null : p)) } }
}

/** Drag a fitted part to another bay; everything between shifts along. */
export function movePartTo(run: Run, uid: string, index: number): Run | null {
  const from = run.parts.findIndex((p) => p.uid === uid)
  const to = Math.min(index, run.parts.length - 1)
  if (from < 0 || from === to) return null
  const parts = [...run.parts]
  const [p] = parts.splice(from, 1)
  parts.splice(to, 0, p)
  return { ...run, parts }
}

export function buyCrew(run: Run): Run | null {
  const id = run.shop.crew
  if (!id || run.money < CREW[id].cost || run.crew.length >= CREW_SLOTS) return null
  const crew = [...run.crew, id]
  return { ...run, money: run.money - CREW[id].cost, crew, parts: id === 'engineer' ? revealAll(run.parts) : run.parts, shop: { ...run.shop, crew: null } }
}

export function buyCommand(run: Run, i: number): Run | null {
  const id = run.shop.commands[i]
  if (!id || run.money < COMMAND[id].cost || run.commands.length >= commandSlots(run.crew)) return null
  return { ...run, money: run.money - COMMAND[id].cost, commands: [...run.commands, id], shop: { ...run.shop, commands: run.shop.commands.map((c, k) => (k === i ? null : c)) } }
}

export function reroll(run: Run): Run | null {
  if (run.money < run.shop.reroll) return null
  return { ...run, money: run.money - run.shop.reroll, shop: rollShop(run.weekend, run.crew, K.isUnlocked, run.shop.reroll + 1) }
}

export function sellPart(run: Run, uid: string): Run {
  const p = run.parts.find((x) => x.uid === uid)
  return p ? { ...run, money: run.money + sellValue(p), parts: run.parts.filter((x) => x !== p) } : run
}

export function movePart(run: Run, uid: string, dir: -1 | 1): Run {
  const i = run.parts.findIndex((p) => p.uid === uid)
  const j = i + dir
  if (i < 0 || j < 0 || j >= run.parts.length) return run
  const parts = [...run.parts]
  ;[parts[i], parts[j]] = [parts[j], parts[i]]
  return { ...run, parts }
}

export function fireCrew(run: Run, id: string): Run | null {
  const crew = run.crew.filter((c) => c !== id)
  if (run.parts.length > partSlots(crew) || run.commands.length > commandSlots(crew)) return null
  return { ...run, crew }
}

export function dropCommand(run: Run, i: number): Run {
  return { ...run, money: run.money + 1, commands: run.commands.filter((_, k) => k !== i) }
}

// ───────────────────────── Session flow ─────────────────────────
export function finishSession(run: Run, r: SessionResult): Run {
  if (run.stage !== 'session') return run
  const kind = kindOf(run)
  const pos = r.order.indexOf(PLAYER_ID)
  const lines: Summary['lines'] = []
  lines.push({ label: `P${pos + 1} prize`, amount: (kind === 'RACE' ? RACE_PRIZE : QUALI_PRIZE)[pos] })
  for (const m of sessionMoney(carOf(run))) lines.push({ label: m.label, amount: m.amount })
  const interest = Math.min(interestCap(run.crew), Math.floor(run.money / 5))
  if (interest > 0) lines.push({ label: 'Interest ($1 per $5)', amount: interest })

  // Cash traits and defects reveal themselves on the payslip.
  let next: Run = { ...run, commands: kind === 'RACE' ? r.hand : run.commands }
  for (const m of sessionMoney(carOf(run))) if (m.ref) next = discover(next, m.ref)

  let money = Math.max(0, run.money + lines.reduce((a, l) => a + l.amount, 0))
  const quit: string[] = []
  let eliminated: string | null = null
  let alive = run.alive
  let outcome: Summary['outcome'] = 'continue'
  if (kind === 'RACE') {
    for (const id of run.crew) {
      if (money >= CREW[id].salary) { money -= CREW[id].salary; lines.push({ label: `${CREW[id].name} salary`, amount: -CREW[id].salary }) }
      else quit.push(id)
    }
    eliminated = r.order[r.order.length - 1]
    if (eliminated === PLAYER_ID) outcome = 'over'
    else {
      alive = alive.filter((i) => i !== eliminated)
      if (!alive.length) outcome = 'champion'
    }
    K.setBest(outcome === 'champion' ? run.weekend + 1 : run.weekend)
  }
  next = { ...next, money, alive, crew: next.crew.filter((c) => !quit.includes(c)) }
  const unlocked = checkUnlocks(next, { brokeDown: kind === 'RACE' && r.condition <= 0, pos, weather: r.weather })
  return {
    ...next,
    stage: 'results',
    lastOrder: r.order,
    refPace: r.avgLap || run.refPace,
    summary: { kind, order: r.order, pos, lines, total: money - run.money, eliminated, quit, unlocked, outcome },
  }
}

export function advance(run: Run): Run {
  const s = run.summary
  if (run.stage !== 'results' || !s) return run
  if (s.outcome !== 'continue') return { ...run, stage: s.outcome }
  const nextWeekend = run.sessionIdx === 2
  const weekend = nextWeekend ? run.weekend + 1 : run.weekend
  return { ...run, weekend, sessionIdx: nextWeekend ? 0 : run.sessionIdx + 1, stage: 'shop', summary: null, shop: rollShop(weekend, run.crew, K.isUnlocked) }
}
