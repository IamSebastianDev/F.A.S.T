import { grain } from '@grainular/grains'
import { did } from '../coach/did'
import { say } from '../coach/say'
import { radioSilence } from '../coach/radio-silence'
import { handSize } from '../game/car/hand-size'
import { PLAYER_ID } from '../game/player-id'
import { type Step } from '../game/scoring/step'
import { type TraitRef } from '../game/car/trait-ref'
import { K } from '../game/career/k'
import { discover } from '../game/season/discover'
import { knownIn } from '../game/season/known-in'
import { carOf } from '../game/season/car-of'
import { kindOf } from '../game/season/kind-of'
import { type Run } from '../game/season/run'
import { type SessionResult } from '../game/season/session-result'
import { trackOf } from '../game/season/track-of'
import { weatherOf } from '../game/season/weather-of'
import { aiChoose } from '../game/session/ai-choose'
import { drawHand } from '../game/session/draw-hand'
import { shuffle } from '../game/session/shuffle'
import { resolveSection } from '../game/session/resolve-section'
import { type SectionResult } from '../game/session/section-result'
import { seeded } from '../game/session/seeded'
import { createSession } from '../game/session/create-session'
import { isOver } from '../game/session/is-over'
import { orderOf } from '../game/session/order-of'
import { sectionsDone } from '../game/session/sections-done'
import { buzz } from '../fx/buzz'
import { sfx } from '../fx/sfx'
import { settings } from '../settings'
import { noteSection } from '../state/note-section'
import { run as liveRun } from '../state/run'
import { shake } from '../state/shake'
import { TRIGGER_MS } from '../ui/trigger-ms'
import { type CarDot } from './circuit/car-dot'
import { gaps } from './gaps'
import { createHolds } from './create-holds'
import { wait } from './wait'
import { type Beat } from './beat'
import { type Bump } from './bump'
import { driverLook } from '../state/driver-look'

type Phase = 'choose' | 'scoring' | 'settle' | 'done'

/** What the player put down on a section, and how it went. */
type Played = { card: string; match: boolean; pace: number }

// Timings at 1× speed, in milliseconds.
const LEAD_IN = 380

const TRIGGER = 700

const DISCOVERY = 1400

const DISCOVERY_MIN = 1100

const PASS = 280

const PASS_MIN = 200

const LAND = 900

const SETTLE = 1100

const AFTER_SKIP = 350

const COUNT = 300

const FINAL_COUNT = 450

/** After this many triggers the count picks up pace, like a long combo. */
const RAMP_AFTER = 2

const RAMP = 0.88

const RAMP_FLOOR = 0.5

const SOUND: Record<Step['tone'], (i: number) => void> = {
  chips: (i) => sfx.chips(i),
  mult: (i) => sfx.mult(i),
  xmult: () => {
    sfx.xmult()
    shake()
  },
  bad: () => sfx.bad(),
  info: () => sfx.info(),
}

/** How far before the section line your car waits while you choose, as a fraction of a lap. */
const WAIT_BEFORE_LINE = 0.008

const signed = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(Math.round(n * 100) / 100)}`

const times = (n: number) => `×${Math.round(n * 100) / 100}`

export const createRace = (start: Run) => {
  const kind = kindOf(start)
  const track = trackOf(start)
  const weather = weatherOf(start)
  const perLap = track.sections.length
  const live = () => liveRun() ?? start
  const speed = () => settings().speed
  const holds = createHolds()

  let alive = true
  // Separate streams, so the cards you draw do not depend on what you or the rivals played before.
  const seed = [start.seed, start.weekend, start.sessionIdx] as const
  const deckRng = seeded(...seed, 'deck')
  const pickRng = seeded(...seed, 'picks')
  const paceRng = seeded(...seed, 'pace')
  let pile = shuffle(start.deck, deckRng)
  const deal = () => {
    const drawn = drawHand(pile, start.deck, handSize(live().crew), deckRng)
    pile = drawn.pile
    return drawn.hand
  }

  const session = grain(createSession(kind, weather, track.sections, start.alive, start.lastOrder, start.refPace, start.stacks))
  /** The card each rival has picked for the section on screen. */
  const rivals = grain(aiChoose(session(), pickRng))
  const phase = grain<Phase>('choose')
  const hand = grain<string[]>(deal())
  /** What you played on each section of the lap on screen. */
  const played = grain<(Played | null)[]>(track.sections.map(() => null))
  const result = grain<SectionResult | null>(null)
  const beat = grain<Beat | null>(null)
  /** A bay the count is passing over because it adds nothing in this section. */
  const passing = grain<string | null>(null)
  /** How far through the count we are, 0 to 1. The cars move along the section with it. */
  const progress = grain(0)
  const prevOrder = grain<string[] | null>(null)
  /** The lap and section on screen; they only move on once a section has settled. */
  const at = grain({ lap: 1, sec: 0 })
  const readout = grain({ base: 0, boost: 1, total: false })
  const bump = grain<Bump>({ n: 0 })
  const pace = grain(0)
  const condition = grain<{ value: number; wear: number | null }>({ value: 100, wear: null })
  /** Cards played this session that did not fit their section, and whether one did on the lap being driven. */
  let misses = 0
  let lapMissed = false
  /** Laps where every card fit its section. */
  let flawlessLaps = 0
  /** Every card played this session, for the statistics. */
  const plays: SessionResult['plays'] = []
  /** Stays true while you are first after every section. */
  let ledAll = true

  const position = () => orderOf(session()).indexOf(PLAYER_ID)

  /** Ease the pace readout to a new value. */
  const countTo = (target: number, ms: number) => {
    const from = pace()
    const began = performance.now()
    const tick = (now: number) => {
      if (!alive) return
      const f = Math.min(1, (now - began) / ms)
      pace.set(Math.round(from + (target - from) * (1 - (1 - f) ** 3)))
      if (f < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  /** A trait fired for the first time: the career learns it now, so it is kept even if the session is left. */
  const learn = (ref: TraitRef) => {
    const r = liveRun()
    if (!r) return
    const found = discover(r, K.profile(), ref)
    K.replace(found.profile)
    liveRun.set(found.run)
  }

  /** Steps that show a trait the player has not seen before, by index. */
  const freshSteps = (steps: Step[]) => {
    const known = knownIn(live())
    const seen = new Set<string>()
    return new Set(
      steps.flatMap((step, i) => {
        if (!step.ref) return []
        const key = `${step.ref.uid}:${step.ref.trait}`
        const first = !known(step.ref) && !seen.has(key)
        seen.add(key)
        return first ? [i] : []
      }),
    )
  }

  /** The count: the section's stat, then each bay top to bottom, the crew, the card and the car's condition. */
  const count = async (steps: Step[]) => {
    const fresh = freshSteps(steps)
    const bays = live().parts.map((p) => p.uid)
    let nextBay = 0
    // Bays with nothing to add get a quick tick, so the firing order stays visible.
    const passTo = async (bay: number) => {
      if (nextBay < bay) beat.set(null)
      while (nextBay < bay && alive && !holds.skipped()) {
        passing.set(bays[nextBay++])
        sfx.tick()
        await holds.hold(Math.max(PASS_MIN, PASS / speed()))
      }
      passing.set(null)
    }

    let base = 0
    let boost = 1
    let fired = 0
    for (const [i, step] of steps.entries()) {
      if (!alive) return
      const isFresh = fresh.has(i)
      // Skipped: nothing more is shown, but what the step revealed is still learned.
      if (holds.skipped()) {
        if (isFresh && step.ref) learn(step.ref)
        continue
      }

      const { target } = step
      if (target.kind === 'part') {
        const bay = bays.indexOf(target.uid)
        if (bay >= nextBay) {
          await passTo(bay)
          nextBay = bay + 1
        }
      } else if (target.kind !== 'stat') {
        await passTo(bays.length)
      }
      if (!alive) return

      progress.set((i + 1) / (steps.length + 1))
      beat.set({ i, step, fresh: isFresh })
      readout.set({ base: step.chips, boost: step.mult, total: false })
      const multiplies = step.tone === 'xmult' || target.kind === 'card' || target.kind === 'condition'
      bump.set({
        n: i,
        base: step.chips === base ? undefined : signed(step.chips - base),
        boost: step.mult === boost ? undefined : multiplies ? times(step.mult / boost) : signed(step.mult - boost),
      })
      countTo(Math.round(step.chips * step.mult), COUNT)
      base = step.chips
      boost = step.mult

      if (isFresh && step.ref) {
        sfx.discover()
        learn(step.ref)
        say('discover')
        await radioSilence()
        await holds.hold(Math.max(DISCOVERY_MIN, DISCOVERY / speed()))
        continue
      }
      SOUND[step.tone](i)
      const ramp = Math.max(RAMP_FLOOR, RAMP ** Math.max(0, fired++ - RAMP_AFTER))
      await holds.hold(Math.max(TRIGGER_MS, TRIGGER / speed()) * ramp)
    }
    await passTo(bays.length)
  }

  /** The section's pace lands. */
  const land = async ({ score, session: next }: SectionResult, card: string) => {
    beat.set(null)
    bump.set({ n: 0 })
    progress.set(1)
    const strong = score.pace >= Math.max(...next.entrants.filter((e) => e.id !== PLAYER_ID).map((e) => e.last))
    readout.set({ base: score.chips, boost: score.mult, total: true })
    countTo(score.pace, FINAL_COUNT / speed())
    condition.set({ value: score.conditionAfter, wear: score.wear })
    played.update((list) => list.map((p, k) => (k === at().sec ? { card, match: score.match, pace: score.pace } : p)))
    plays.push({ card, match: score.match, pace: score.pace })
    noteSection(score.mult, score.pace)
    sfx.total(strong)
    shake(strong)
    if (!score.match) {
      misses++
      lapMissed = true
      say('miss')
    }
    await radioSilence()
    await (holds.skipped() ? wait(AFTER_SKIP) : holds.hold(LAND / Math.sqrt(speed())))
  }

  /** The running order shuffles. */
  const settle = async ({ session: next, blockedBy }: SectionResult) => {
    const before = position()
    prevOrder.set(orderOf(session()))
    session.set(next)
    progress.set(0)
    phase.set('settle')
    const after = position()
    if (after !== 0) ledAll = false
    if (after < before) sfx.overtake()
    if (after > before) sfx.overtaken()
    if (blockedBy) buzz(60)
    say('tower')
    await radioSilence()
    await (holds.skipped() ? wait(AFTER_SKIP) : holds.hold(SETTLE / Math.sqrt(speed())))
  }

  /** On to the next section, with a fresh hand at the start of a lap. */
  const advance = () => {
    const s = session()
    // A lap has ended when the next section is the first of a lap, or the session is over.
    if (s.sec === 0 || isOver(s)) {
      if (!lapMissed) flawlessLaps++
      lapMissed = false
    }
    if (isOver(s)) {
      return phase.set('done')
    }
    if (s.sec === 0) {
      say('new-lap')
      hand.set(deal())
      played.set(track.sections.map(() => null))
    }
    at.set({ lap: s.lap, sec: s.sec })
    rivals.set(aiChoose(s, pickRng))
    condition.update((c) => ({ value: c.value, wear: null }))
    phase.set('choose')
  }

  /** Play the card at `i` of the hand on the section that is up. */
  const play = async (i: number) => {
    const card = hand()[i]
    if (phase() !== 'choose' || !alive || !card) return
    const outcome = resolveSection(session(), carOf(live()), start.weekend, card, rivals(), paceRng)

    sfx.go()
    hand.update((h) => h.filter((_, k) => k !== i))
    result.set(outcome)
    readout.set({ base: 0, boost: 1, total: false })
    bump.set({ n: 0 })
    pace.set(0)
    condition.set({ value: outcome.score.conditionBefore, wear: null })
    holds.reset()
    did('play')
    did('play-any')
    phase.set('scoring')
    say('count')
    // The car waits while Gus explains, so what he talks about is still to come.
    await radioSilence()
    if (!alive) return

    await holds.hold(LEAD_IN / speed())
    await count(outcome.score.steps)
    if (!alive) return
    await land(outcome, card)
    if (!alive) return
    await settle(outcome)
    if (!alive) return
    advance()
  }

  /**
   * Where every car is on the circuit, for the frame being drawn. The field is placed around you, not the
   * leader: while you choose, your car waits just before the line of the section that is up, cars ahead
   * of you are already into it and cars behind trail. During the count you drive the section.
   */
  const cars = (): CarDot[] => {
    const now = session()
    const outcome = phase() === 'scoring' ? result() : null
    const from = gaps(now)
    const to = outcome ? gaps(outcome.session) : from
    const along = outcome ? progress() : 0
    const done = sectionsDone(now)
    const behind = (id: string) => from[id] + (to[id] - from[id]) * along
    const you = behind(PLAYER_ID)
    // The same small gap before the line at both ends of the count, so nothing jumps when the next section comes up.
    const line = (done + along) / perLap - WAIT_BEFORE_LINE
    return now.entrants.map((e) => ({
      id: e.id,
      ...driverLook(e.id),
      target: line - (behind(e.id) - you),
    }))
  }

  /** The finished session, for the results. */
  const summary = (): SessionResult => {
    const s = session()
    return {
      order: orderOf(s),
      totals: Object.fromEntries(s.entrants.map((e) => [e.id, e.total])),
      condition: s.condition,
      weather,
      avgPace: s.entrants.reduce((sum, e) => sum + e.total, 0) / s.entrants.length / (s.laps * perLap),
      misses,
      flawlessLaps,
      plays,
      ledAll,
      overtakes: s.overtakes,
      stacks: s.stacks,
    }
  }

  return {
    start, kind, track, weather,
    session, rivals, phase, hand, played, result, beat, passing, prevOrder, at, readout, bump, pace, condition,
    play, cars, summary, position,
    /** Cards not drawn yet. */
    pile: () => [...pile],
    /** The weather of the lap on screen. */
    currentWeather: () => weather[at().lap - 1],
    /** A click while the count or the reshuffle is running jumps to its result. */
    skip: () => {
      if (phase() === 'scoring' || phase() === 'settle') holds.skip()
    },
    dispose: () => {
      alive = false
    },
  }
}
