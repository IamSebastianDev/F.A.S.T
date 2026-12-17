import { type Car, type TraitRef } from '../car/car'
import { perk } from '../car/crew-perks'
import { isActive, scaled, type LapCtx } from '../car/trait-conditions'
import { isWeatherproof, weatherFactor } from '../car/weather-factor'
import { RULES } from '../constants'
import { CARD, cardFits } from '../defs/cards'
import { CREW } from '../defs/crew'
import { DEFECT } from '../defs/defects'
import { PART } from '../defs/parts'
import { SECTION } from '../defs/sections'
import { BASE_STATS, STAT_NAME, STAT_SHORT, type StatKey } from '../defs/stats'
import { type Trait } from '../defs/traits'
import { WEATHER } from '../defs/weather'
import { cardFactor } from './card-factor'
import { fmt } from './format'

export type StepTarget =
  | { kind: 'stat'; stat: StatKey }
  | { kind: 'part'; uid: string }
  | { kind: 'crew'; id: string }
  | { kind: 'card' }
  | { kind: 'condition' }

export type Tone = 'chips' | 'mult' | 'xmult' | 'bad' | 'info'

export type Step = {
  target: StepTarget
  label: string
  tone: Tone
  chips: number
  mult: number
  ref?: TraitRef
}

export type Score = {
  steps: Step[]
  chips: number
  mult: number
  pace: number
  wear: number
  match: boolean
  conditionBefore: number
  conditionAfter: number
  reliability: number
}

/** One section: the section's stat is BASE, then bays fire in order, then crew, then the card. */
export const scoreSection = (car: Car, ctx: LapCtx): Score => {
  const steps: Step[] = []
  const card = CARD[ctx.card]
  const match = cardFits(ctx.card, ctx.section)
  const proof = isWeatherproof(car, ctx.card)
  const stat = SECTION[ctx.section].stat
  const wf = weatherFactor(stat, ctx.weather, proof)
  const surge = WEATHER[ctx.weather].boost ?? 1
  let chips = 0
  let mult = 1
  let reliability = BASE_STATS.reliability
  let extraWear = 0
  let condition = ctx.condition
  const push = (target: StepTarget, label: string, tone: Tone, ref?: TraitRef) =>
    steps.push({ target, label, tone, chips: Math.round(chips), mult: Math.round(mult * 100) / 100, ref })

  // 1. The section asks for one stat.
  chips += BASE_STATS[stat] * wf
  push({ kind: 'stat', stat }, `${BASE_STATS[stat]}${wf !== 1 ? ` ×${fmt(wf)}` : ''}`, 'chips')

  // Repairs land first so the car is judged in its repaired state.
  if (card.repair) condition = Math.min(100, condition + card.repair)
  const live: LapCtx = { ...ctx, condition }

  // 2. Parts, left to right. An amplifier boosts the +Boost of whatever sits in the next bay.
  let ampNext = 1
  for (let bay = 0; bay < car.parts.length; bay++) {
    const p = car.parts[bay]
    const amp = ampNext
    ampNext = 1
    const target: StepTarget = { kind: 'part', uid: p.uid }
    const own: [Trait, number | 'defect'][] = PART[p.defId].traits.map((t, i) => [t, i])
    const all: [Trait, number | 'defect'][] = [...own]
    if (p.defect) all.push([DEFECT[p.defect].trait, 'defect'])
    // Pristine: the part's own traits fire a second time. Tuned: its gains are 50% bigger.
    if (p.mod === 'pristine') all.push(...own)
    const tune = p.mod === 'tuned' ? 1.5 : 1
    for (const [t, i] of all) {
      const e = t.effect
      const ref: TraitRef = { uid: p.uid, trait: i }
      if (e.kind === 'money') continue
      if (!isActive(t.when, live, car, bay)) continue
      if (e.kind === 'weatherproof') {
        if ((WEATHER[ctx.weather].w[stat] ?? 1) < 1) push(target, 'WEATHERPROOF', 'info', ref)
        continue
      }
      if (e.kind === 'amp') {
        if (bay < car.parts.length - 1) { ampNext = e.amount; push(target, `NEXT BAY ×${fmt(e.amount)}`, 'info', ref) }
        continue
      }
      const raw = scaled(t, car, bay, ctx.streak)
      const v = raw > 0 && (e.kind === 'stat' || e.kind === 'mult') ? raw * tune : raw
      if (v === 0) continue
      if (e.kind === 'stat') {
        if (e.stat === 'reliability') {
          reliability += v
          push(target, `${v > 0 ? '+' : ''}${v} ${STAT_SHORT.reliability}`, v < 0 ? 'bad' : 'info', ref)
        } else if (e.stat === stat) {
          // Only the stat this section asks for counts here.
          chips += v * wf
          push(target, `${v > 0 ? '+' : ''}${v} ${STAT_NAME[e.stat]}`, v < 0 ? 'bad' : 'chips', ref)
        }
      } else if (e.kind === 'mult') {
        const m = v > 0 ? v * amp * surge : v
        mult += m
        push(target, `${m > 0 ? '+' : ''}${fmt(m)} Boost`, m < 0 ? 'bad' : 'mult', ref)
      } else if (e.kind === 'xmult') {
        mult *= v
        push(target, `×${fmt(v)} Boost`, 'xmult', ref)
      } else if (e.kind === 'wear') {
        const w = v / ctx.perLap
        extraWear += w
        push(target, `+${fmt(w)} wear`, 'bad', ref)
      }
    }
  }

  // 3. Crew: the same kinds of trait as parts, with no bay.
  for (const id of car.crew) {
    for (const t of CREW[id].traits ?? []) {
      const e = t.effect
      if (!isActive(t.when, live)) continue
      const v = scaled(t, car, -1, ctx.streak)
      if (e.kind === 'mult' && v !== 0) {
        const m = v > 0 ? v * surge : v
        mult += m
        push({ kind: 'crew', id }, `${m > 0 ? '+' : ''}${fmt(m)} Boost`, m < 0 ? 'bad' : 'mult')
      } else if (e.kind === 'xmult') {
        mult *= v
        push({ kind: 'crew', id }, `×${fmt(v)} Boost`, 'xmult')
      } else if (e.kind === 'stat' && e.stat === stat && v !== 0) {
        chips += v * wf
        push({ kind: 'crew', id }, `${v > 0 ? '+' : ''}${v} ${STAT_NAME[e.stat]}`, v < 0 ? 'bad' : 'chips')
      }
    }
  }

  // 4. The driving card.
  const f = cardFactor(ctx.card, ctx.section, { leading: ctx.pos === 1, weather: ctx.weather })
  if (card.repair) push({ kind: 'card' }, `+${card.repair} Condition`, 'info')
  // Adaptable: a wrong section costs nothing. Mastered: a fitting card's ×Boost counts twice.
  const adaptable = card.mod === 'adaptable'
  if (!match && adaptable) push({ kind: 'card' }, 'ADAPTABLE · NO PENALTY', 'info')
  else if (!match) {
    mult *= f
    push({ kind: 'card' }, `WRONG SECTION ×${fmt(f)}`, 'bad')
    if (RULES.wear.miss) push({ kind: 'condition' }, `+${RULES.wear.miss} WEAR`, 'bad')
  }
  else if (f !== 1) {
    mult *= f
    push({ kind: 'card' }, `FITS ×${fmt(f)} Boost`, f < 1 ? 'bad' : 'xmult')
    if (card.mod === 'mastered' && f > 1) { mult *= f; push({ kind: 'card' }, `MASTERED ×${fmt(f)} Boost`, 'xmult') }
  }
  else if (card.block) push({ kind: 'card' }, 'HOLD THE LINE', 'info')
  else if (!card.repair) push({ kind: 'card' }, 'NO BOOST', 'info')

  // 5. Car condition.
  const C = RULES.condition
  if (condition <= 0) {
    mult *= C.brokenFactor
    push({ kind: 'condition' }, `BROKEN ×${fmt(C.brokenFactor)}`, 'bad')
  } else if (condition < C.damagedBelow) {
    mult *= C.damagedFactor
    push({ kind: 'condition' }, `DAMAGED ×${fmt(C.damagedFactor)}`, 'bad')
  }

  mult = Math.max(0.1, mult)
  const pace = Math.max(0, Math.round(chips * mult))

  let wear = Math.max(0, RULES.wear.base - reliability * RULES.wear.perReliability) + extraWear
  if (!proof) wear *= WEATHER[ctx.weather].wear
  // A card that does not fit the section is hard on the car.
  wear = Math.round(wear + card.wear + (match || adaptable ? 0 : RULES.wear.miss))
  let after = condition - wear
  after += perk(car.crew, 'repair')
  after = Math.max(0, Math.min(100, after))

  return { steps, chips: Math.round(chips), mult: Math.round(mult * 100) / 100, pace, wear, match, conditionBefore: condition, conditionAfter: after, reliability }
}
