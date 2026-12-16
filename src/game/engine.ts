import {
  BASE_STATS, COMMAND, COMMANDS, CREW, CREWS, DEFECT, DEFECTS, DRIVER, PART, PARTS, PERF, PLAYER_ID, QUALI_LAPS,
  STAT_NAME, STAT_SHORT, STATS, TRACKS, WEATHER, WEEKENDS, describeTrait,
  type Per, type PerfKey, type Rarity, type StatKey, type TrackDef, type Trait, type Weather, type When,
} from './data'

export type Rng = () => number
export type SessionKind = 'Q1' | 'Q2' | 'RACE'

export interface PartInstance { uid: string; defId: string; defect: string | null; defectKnown: boolean }
export interface Car { parts: PartInstance[]; crew: string[]; money: number }
export type Weights = Record<PerfKey, number>
export interface TraitRef { uid: string; trait: number | 'defect' }

export const AI_GROWTH = 1.52
export const AI_STAT_GROWTH = 0.2
export const AI_BASE = 1.1

let uidCounter = 0
export const newUid = () => `p${Date.now().toString(36)}${(uidCounter++).toString(36)}`
const pick = <T,>(xs: T[], rng: Rng): T => xs[Math.floor(rng() * xs.length)]
const fmt = (n: number) => (Math.round(n * 100) / 100).toString()

// ───────────────────────── Trait evaluation ─────────────────────────
export interface LapCtx {
  weather: Weather
  lap: number
  laps: number
  pos: number
  field: number
  condition: number
  command: string | null
  weights: Weights
}

/** `bay` is the index of the part the trait belongs to; only positional rules need it. */
export function countFor(per: Per | undefined, car: Car, bay = -1): number {
  if (!per) return 1
  if (per === 'before') return Math.max(0, bay)
  if (per === 'after') return bay < 0 ? 0 : car.parts.length - 1 - bay
  if (per === 'engine') return car.parts.filter((p) => PART[p.defId].category === 'Engine').length
  if (per === 'part') return car.parts.length
  if (per === 'defect') return car.parts.filter((p) => p.defect).length
  if (per === 'money5') return Math.floor(Math.max(0, car.money) / 5)
  const n: Record<string, number> = {}
  for (const p of car.parts) n[p.defId] = (n[p.defId] ?? 0) + 1
  return car.parts.filter((p) => n[p.defId] > 1).length
}

/** Rules that depend only on where the part is bolted, not on the lap. */
export function bayActive(when: When | undefined, car: Car, bay: number): boolean {
  if (!when) return true
  if (when.bay === 'first' && bay !== 0) return false
  if (when.bay === 'last' && bay !== car.parts.length - 1) return false
  if (when.after && (bay < 1 || PART[car.parts[bay - 1].defId].category !== when.after)) return false
  return true
}

export function isActive(when: When | undefined, ctx: LapCtx, car?: Car, bay = -1): boolean {
  if (!when) return true
  if (car && !bayActive(when, car, bay)) return false
  if (when.weather && !when.weather.includes(ctx.weather)) return false
  if (when.lap === 'first' && ctx.lap !== 1) return false
  if (when.lap === 'final' && ctx.lap !== ctx.laps) return false
  if (when.lap === 'odd' && ctx.lap % 2 === 0) return false
  if (when.lap === 'late' && ctx.lap < 3) return false
  if (when.pos === 'lead' && ctx.pos !== 1) return false
  if (when.pos === 'chase' && ctx.pos === 1) return false
  if (when.pos === 'last' && ctx.pos !== ctx.field) return false
  if (when.state === 'damaged' && ctx.condition >= 50) return false
  if (when.state === 'healthy' && ctx.condition < 50) return false
  return true
}

function scaled(t: Trait, car: Car, bay = -1): number {
  const e = t.effect
  if (e.kind === 'weatherproof') return 0
  if (e.kind === 'xmult' || e.kind === 'amp') return e.amount
  let v = e.amount * countFor(t.per, car, bay)
  if (t.cap) v = Math.sign(v) * Math.min(Math.abs(v), t.cap)
  return v
}

export function isWeatherproof(car: Car, command: string | null = null): boolean {
  return command === 'wet' || car.crew.includes('meteo')
    || car.parts.some((p) => PART[p.defId].traits.some((t) => t.effect.kind === 'weatherproof'))
}

export function effWeights(base: Weights, weather: Weather, proof: boolean): Weights {
  const out = { ...base }
  for (const s of PERF) {
    let f = WEATHER[weather].w[s] ?? 1
    if (proof && f < 1) f = 1
    out[s] = base[s] * f
  }
  return out
}

/** Garage stats: base + unconditional stat traits. `known` filters to what the player has discovered. */
export function displayStats(car: Car, known?: (ref: TraitRef) => boolean): Record<StatKey, number> {
  const out = { ...BASE_STATS }
  for (const p of car.parts) {
    const all: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    for (const [t, i] of all) {
      if (t.effect.kind !== 'stat' || t.when) continue
      if (known && !known({ uid: p.uid, trait: i })) continue
      out[t.effect.stat] += scaled(t, car, car.parts.indexOf(p))
    }
  }
  return out
}

export const partSlots = (crew: string[]) => 6 + (crew.includes('fabricator') ? 2 : 0)
export const commandSlots = (crew: string[]) => 2 + (crew.includes('strategist') ? 1 : 0)
export const CREW_SLOTS = 2
export const interestCap = (crew: string[]) => (crew.includes('accountant') ? 10 : 5)
export const sellValue = (p: PartInstance) => Math.max(1, Math.floor(PART[p.defId].cost / 2))

export function commandFactor(id: string | null, o: { leading: boolean; weather: Weather; boosted: boolean }): number {
  if (!id) return 1
  let f = COMMAND[id].factor
  if (id === 'slip' && o.leading) f = 1
  if (id === 'wet' && o.weather === 'dry') f = 1
  if (o.boosted && f > 1) f = 1 + (f - 1) * 1.5
  return f
}

// ───────────────────────── Lap scoring (the player's car) ─────────────────────────
export type StepTarget =
  | { kind: 'stat'; stat: StatKey }
  | { kind: 'part'; uid: string }
  | { kind: 'crew'; id: string }
  | { kind: 'command' }
  | { kind: 'condition' }
export type Tone = 'chips' | 'mult' | 'xmult' | 'bad' | 'info'

export interface Step {
  target: StepTarget
  label: string
  tone: Tone
  chips: number
  mult: number
  ref?: TraitRef
}

export interface LapScore {
  steps: Step[]
  chips: number
  mult: number
  pace: number
  wear: number
  conditionBefore: number
  conditionAfter: number
  reliability: number
}

export function scoreLap(car: Car, ctx: LapCtx): LapScore {
  const steps: Step[] = []
  const proof = isWeatherproof(car, ctx.command)
  const w = effWeights(ctx.weights, ctx.weather, proof)
  const storm = ctx.weather === 'storm'
  let chips = 0
  let mult = 1
  let reliability = BASE_STATS.reliability
  let extraWear = 0
  let condition = ctx.condition
  const push = (target: StepTarget, label: string, tone: Tone, ref?: TraitRef) =>
    steps.push({ target, label, tone, chips: Math.round(chips), mult: Math.round(mult * 100) / 100, ref })

  // 1. The base car, stat by stat, weighted by the track.
  for (const s of PERF) {
    chips += BASE_STATS[s] * w[s]
    push({ kind: 'stat', stat: s }, `${BASE_STATS[s]} ×${fmt(w[s])}`, 'chips')
  }

  // Repair lands first so the car is judged in its repaired state.
  if (ctx.command === 'repair') condition = Math.min(100, condition + 50)
  const live: LapCtx = { ...ctx, condition }

  // 2. Parts, left to right.
  // An amplifier boosts the +Boost of whatever sits in the next bay.
  let ampNext = 1
  for (let bay = 0; bay < car.parts.length; bay++) {
    const p = car.parts[bay]
    const amp = ampNext
    ampNext = 1
    const target: StepTarget = { kind: 'part', uid: p.uid }
    const all: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    for (const [t, i] of all) {
      const e = t.effect
      const ref: TraitRef = { uid: p.uid, trait: i }
      if (e.kind === 'money') continue
      if (!isActive(t.when, live, car, bay)) continue
      if (e.kind === 'weatherproof') {
        if (ctx.weather !== 'dry') push(target, 'WEATHERPROOF', 'info', ref)
        continue
      }
      if (e.kind === 'amp') {
        if (bay < car.parts.length - 1) { ampNext = e.amount; push(target, `NEXT BAY ×${fmt(e.amount)}`, 'info', ref) }
        continue
      }
      const v = scaled(t, car, bay)
      if (v === 0) continue
      if (e.kind === 'stat') {
        if (e.stat === 'reliability') {
          reliability += v
          push(target, `${v > 0 ? '+' : ''}${v} ${STAT_SHORT.reliability}`, v < 0 ? 'bad' : 'info', ref)
        } else {
          chips += v * w[e.stat]
          push(target, `${v > 0 ? '+' : ''}${v} ${STAT_NAME[e.stat]}`, v < 0 ? 'bad' : 'chips', ref)
        }
      } else if (e.kind === 'mult') {
        const m = v > 0 ? v * amp * (storm ? 2 : 1) : v
        mult += m
        push(target, `${m > 0 ? '+' : ''}${fmt(m)} Boost`, m < 0 ? 'bad' : 'mult', ref)
      } else if (e.kind === 'xmult') {
        mult *= v
        push(target, `×${fmt(v)} Boost`, 'xmult', ref)
      } else if (e.kind === 'wear') {
        extraWear += v
        push(target, `+${v} wear`, 'bad', ref)
      }
    }
  }

  // 3. Crew.
  if (car.crew.includes('meteo') && ctx.weather !== 'dry') {
    const m = storm ? 1.5 : 0.75
    mult += m
    push({ kind: 'crew', id: 'meteo' }, `+${fmt(m)} Boost`, 'mult')
  }
  if (car.crew.includes('spotter') && ctx.pos !== 1) {
    const m = storm ? 1 : 0.5
    mult += m
    push({ kind: 'crew', id: 'spotter' }, `+${fmt(m)} Boost`, 'mult')
  }

  // 4. Command.
  const boosted = car.crew.includes('strategist')
  if (ctx.command) {
    const f = commandFactor(ctx.command, { leading: ctx.pos === 1, weather: ctx.weather, boosted })
    if (ctx.command === 'repair') push({ kind: 'command' }, '+50 Condition', 'info')
    if (f !== 1) {
      mult *= f
      push({ kind: 'command' }, `×${fmt(f)} Boost`, f < 1 ? 'bad' : 'xmult')
    } else if (ctx.command === 'defend') push({ kind: 'command' }, 'HOLD THE LINE', 'info')
    else if (ctx.command !== 'repair') push({ kind: 'command' }, 'NO EFFECT', 'bad')
  }

  // 5. Car condition.
  if (condition <= 0) {
    mult *= 0.4
    push({ kind: 'condition' }, 'BROKEN ×0.4', 'bad')
  } else if (condition < 50) {
    mult *= 0.75
    push({ kind: 'condition' }, 'DAMAGED ×0.75', 'bad')
  }

  mult = Math.max(0.1, mult)
  const pace = Math.max(0, Math.round(chips * mult))

  let wear = Math.max(0, 20 - reliability * 0.25) + extraWear
  if (!proof) wear *= WEATHER[ctx.weather].wear
  if (ctx.command) wear += COMMAND[ctx.command].wear
  wear = Math.round(wear)
  let after = condition - wear
  if (car.crew.includes('mechanic')) after += 15
  after = Math.max(0, Math.min(100, after))

  return { steps, chips: Math.round(chips), mult: Math.round(mult * 100) / 100, pace, wear, conditionBefore: condition, conditionAfter: after, reliability }
}

/** Per-session cash traits. */
export function sessionMoney(car: Car): { label: string; amount: number; ref?: TraitRef }[] {
  const out: { label: string; amount: number; ref?: TraitRef }[] = []
  for (const p of car.parts) {
    const all: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    for (const [t, i] of all) {
      if (t.effect.kind !== 'money') continue
      const v = scaled(t, car, car.parts.indexOf(p))
      if (v !== 0) out.push({ label: i === 'defect' ? DEFECT[p.defect!].name : PART[p.defId].name, amount: v, ref: { uid: p.uid, trait: i } })
    }
  }
  if (car.crew.includes('accountant')) out.push({ label: 'Accountant', amount: 2 })
  return out
}

// ───────────────────────── Rivals ─────────────────────────
export function aiPace(id: string, weekend: number, w: Weights, command: string | null, leading: boolean, weather: Weather, rng: Rng): number {
  const d = DRIVER[id]
  let chips = 0
  for (const s of PERF) chips += d.profile[s] * (1 + AI_STAT_GROWTH * (weekend - 1)) * w[s]
  const mult = d.strength * AI_BASE * AI_GROWTH ** (weekend - 1)
  const f = commandFactor(command, { leading, weather, boosted: false })
  return Math.round(chips * mult * f * (0.94 + rng() * 0.12))
}

// ───────────────────────── Sessions ─────────────────────────
export interface Entrant { id: string; total: number; last: number; cmds: string[]; played: string | null; blocked: boolean }
export interface Session {
  kind: SessionKind
  laps: number
  /** next lap to run, 1-based; laps+1 once finished */
  lap: number
  weather: Weather[]
  entrants: Entrant[]
  condition: number
  refPace: number
}

export const orderOf = (s: Session): string[] => [...s.entrants].sort((a, b) => b.total - a.total).map((e) => e.id)

const AI_COMMANDS = ['push', 'push', 'defend', 'slip', 'slip', 'overboost']

export function createSession(kind: SessionKind, weather: Weather[], rivals: string[], startOrder: string[], refPace: number, rng: Rng = Math.random): Session {
  const ids = [PLAYER_ID, ...rivals]
  const order = [...startOrder.filter((i) => ids.includes(i)), ...ids.filter((i) => !startOrder.includes(i))]
  const n = order.length
  const entrants = order.map((id, i) => ({
    id,
    // Grid: pole gets a head start in the race; in qualifying it is only a running order.
    total: kind === 'RACE' ? Math.round((n - 1 - i) * 0.06 * refPace) : (n - 1 - i) * 0.001,
    last: 0,
    cmds: kind === 'RACE' && id !== PLAYER_ID ? [pick(AI_COMMANDS, rng), pick(AI_COMMANDS, rng)] : [],
    played: null,
    blocked: false,
  }))
  return { kind, laps: weather.length, lap: 1, weather, entrants, condition: 100, refPace }
}

export function aiChoose(s: Session, rng: Rng = Math.random): Record<string, string | null> {
  const out: Record<string, string | null> = {}
  const order = orderOf(s)
  const lapsLeft = s.laps - s.lap + 1
  for (const e of s.entrants) {
    if (e.id === PLAYER_ID) continue
    out[e.id] = null
    if (!e.cmds.length || rng() > e.cmds.length / lapsLeft) continue
    const pos = order.indexOf(e.id) + 1
    const ok = e.cmds.filter((c) => !(c === 'slip' && pos === 1) && !(c === 'defend' && pos === order.length))
    if (ok.length) out[e.id] = pick(ok, rng)
  }
  return out
}

export interface LapResult { session: Session; score: LapScore; blockedBy: string | null }

export function resolveLap(s: Session, car: Car, track: TrackDef, weekend: number, playerCmd: string | null, aiCmds: Record<string, string | null>, rng: Rng = Math.random): LapResult {
  const order = orderOf(s)
  const weather = s.weather[s.lap - 1]
  let score!: LapScore
  const next: Entrant[] = s.entrants.map((e) => {
    const pos = order.indexOf(e.id) + 1
    if (e.id === PLAYER_ID) {
      score = scoreLap(car, { weather, lap: s.lap, laps: s.laps, pos, field: order.length, condition: s.condition, command: playerCmd, weights: track.weights })
      return { ...e, total: e.total + score.pace, last: score.pace, played: playerCmd, blocked: false }
    }
    const cmd = aiCmds[e.id] ?? null
    const w = effWeights(track.weights, weather, cmd === 'wet')
    const pace = aiPace(e.id, weekend, w, cmd, pos === 1, weather, rng)
    const cmds = [...e.cmds]
    if (cmd) cmds.splice(cmds.indexOf(cmd), 1)
    return { ...e, total: e.total + pace, last: pace, cmds, played: cmd, blocked: false }
  })
  // Defend: anyone who started the lap behind a defender cannot finish it ahead of them.
  let blockedBy: string | null = null
  const before = Object.fromEntries(s.entrants.map((e) => [e.id, e.total]))
  for (const id of order) {
    const d = next.find((e) => e.id === id)!
    if (d.played !== 'defend') continue
    for (const x of next) {
      if (before[x.id] < before[d.id] && x.total >= d.total) {
        x.total = d.total - 1
        x.blocked = true
        if (x.id === PLAYER_ID) blockedBy = d.id
      }
    }
  }
  return { session: { ...s, lap: s.lap + 1, entrants: next, condition: score.conditionAfter }, score, blockedBy }
}

// ───────────────────────── Season & shop ─────────────────────────
export interface Weekend { trackId: string; weather: Record<SessionKind, Weather[]> }

function rollWeather(track: TrackDef, laps: number, rng: Rng): Weather[] {
  return Array.from({ length: laps }, () => (rng() < 0.45 ? 'dry' : pick(track.weather, rng)))
}

export function buildSchedule(rng: Rng = Math.random): Weekend[] {
  const out: Weekend[] = []
  let bag: string[] = []
  for (let i = 0; i < WEEKENDS; i++) {
    if (!bag.length) bag = TRACKS.map((t) => t.id).sort(() => rng() - 0.5).filter((id) => id !== out[out.length - 1]?.trackId)
    const nextId = bag.shift()
    const track = TRACKS.find((t) => t.id === nextId)!
    out.push({
      trackId: track.id,
      weather: { Q1: rollWeather(track, QUALI_LAPS, rng), Q2: rollWeather(track, QUALI_LAPS, rng), RACE: rollWeather(track, track.laps, rng) },
    })
  }
  return out
}

export interface Shop { parts: (PartInstance | null)[]; crew: string | null; commands: (string | null)[]; reroll: number }

function rollRarity(weekend: number, rng: Rng): Rarity {
  const w: [Rarity, number][] = [['common', 62 - 5 * weekend], ['uncommon', 26 + weekend], ['rare', 10 + 2.5 * weekend], ['legendary', 2 + 1.5 * weekend]]
  let r = rng() * w.reduce((a, [, n]) => a + n, 0)
  for (const [k, n] of w) { if ((r -= n) <= 0) return k }
  return 'common'
}

export function rollPart(weekend: number, unlocked: (id: string) => boolean, rng: Rng = Math.random): PartInstance {
  const rarity = rollRarity(weekend, rng)
  const pool = PARTS.filter((p) => p.rarity === rarity && (!p.locked || unlocked(p.id)))
  const def = pick(pool, rng)
  return { uid: newUid(), defId: def.id, defect: rng() < 0.6 ? pick(DEFECTS, rng).id : null, defectKnown: false }
}

export function rollShop(weekend: number, crew: string[], unlocked: (id: string) => boolean, reroll = 2, rng: Rng = Math.random): Shop {
  const free = CREWS.filter((c) => !crew.includes(c.id))
  return {
    parts: [0, 1, 2].map(() => rollPart(weekend, unlocked, rng)),
    crew: free.length ? pick(free, rng).id : null,
    commands: [pick(COMMANDS, rng).id, pick(COMMANDS, rng).id],
    reroll,
  }
}

export const traitText = (p: PartInstance, i: number | 'defect') =>
  describeTrait(i === 'defect' ? DEFECT[p.defect!].trait : PART[p.defId].traits[i])

export { STATS, CREW }

/**
 * Does this part's bay matter, and is it currently in a good one?
 * 'on' / 'off' for parts with a (known) positional trait, null otherwise.
 */
export function bayStatus(car: Car, bay: number, known: (ref: TraitRef) => boolean): 'on' | 'off' | null {
  const p = car.parts[bay]
  let status: 'on' | 'off' | null = null
  PART[p.defId].traits.forEach((t, i) => {
    if (!known({ uid: p.uid, trait: i })) return
    const positional = t.when?.bay || t.when?.after || t.per === 'before' || t.per === 'after' || t.effect.kind === 'amp'
    if (!positional) return
    const ok = t.effect.kind === 'amp' ? bay < car.parts.length - 1
      : bayActive(t.when, car, bay) && (t.per !== 'before' && t.per !== 'after' ? true : countFor(t.per, car, bay) > 0)
    if (ok) status = 'on'
    else status ??= 'off'
  })
  return status
}
