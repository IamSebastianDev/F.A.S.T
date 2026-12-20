import { actingCrew } from '../car/acting-crew'
import { type Car } from '../car/car'
import { cardSuits } from '../car/card-suits'
import { perkWith } from '../car/perk-with'
import { type TraitRef } from '../car/trait-ref'
import { crewBonus } from '../car/crew-bonus'
import { partTraits } from '../car/part-traits'
import { withModifier } from '../car/with-modifier'
import { isActive } from '../car/is-active'
import { type LapCtx } from '../car/lap-ctx'
import { scaled } from '../car/scaled'
import { statCounts } from '../car/stat-counts'
import { triggers } from '../car/triggers'
import { isWeatherproof } from '../car/is-weatherproof'
import { weatherFactor } from '../car/weather-factor'
import { RULES } from '../rules'
import { CARD } from '../defs/card'
import { cardFits } from '../defs/card-fits'
import { CREW } from '../defs/crew'
import { PERK } from '../defs/perk'
import { SECTION } from '../defs/section'
import { BASE_STATS } from '../defs/base-stats'
import { STAT_NAME } from '../defs/stat-name'
import { STAT_SHORT } from '../defs/stat-short'
import { WEATHER } from '../defs/weather'
import { baseWear } from './base-wear'
import { cardFactor } from './card-factor'
import { fmt } from './format'
import { type Score } from './score'
import { type StepTarget } from './step-target'
import { type Step } from './step'
import { type Tone } from './tone'

/** One section: the section's stat is BASE, then bays fire in order, then crew, perks and the card. */
export const scoreSection = (car: Car, ctx: LapCtx): Score => {
  const steps: Step[] = []
  const card = CARD[ctx.card]
  const suits = cardSuits(car.perks, ctx.card, ctx.section, ctx.weather)
  const improvised = !suits && !ctx.improvised && !!perkWith(car.perks, 'improvise')
  const match = suits || improvised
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
  const live = { ...ctx, condition, match }

  // 2. Parts, left to right. An amplifier boosts the +Boost of whatever sits in the next bay.
  let ampNext = 1
  for (let bay = 0; bay < car.parts.length; bay++) {
    const p = car.parts[bay]
    const amp = ampNext
    ampNext = 1
    const target: StepTarget = { kind: 'part', uid: p.uid }
    const times = triggers(car, bay, ctx.lap === ctx.laps)
    const fire = ([t, i]: ReturnType<typeof partTraits>[number]) => {
      const e = t.effect
      const ref: TraitRef | undefined = i === 'mod' ? undefined : { uid: p.uid, trait: i }
      if (e.kind === 'money') return
      if (!isActive(t.when, live, car, bay)) return
      if (e.kind === 'weatherproof') {
        if ((WEATHER[ctx.weather].w[stat] ?? 1) < 1) push(target, 'WEATHERPROOF', 'info', ref)
        return
      }
      if (e.kind === 'amp') {
        if (bay < car.parts.length - 1) { ampNext *= e.amount; push(target, `NEXT BAY ×${fmt(e.amount)}`, 'info', ref) }
        return
      }
      const v = withModifier(p, t, scaled(t, car, bay, ctx.streak))
      if (v === 0) return
      if (e.kind === 'stat') {
        if (e.stat === 'reliability') {
          reliability += v
          push(target, `${v > 0 ? '+' : ''}${v} ${STAT_SHORT.reliability}`, v < 0 ? 'bad' : 'info', ref)
        } else if (statCounts(p, e.stat, stat)) {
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
    for (let n = 0; n < times; n++) {
      if (n) push(target, 'AGAIN!', 'info')
      partTraits(p).forEach(fire)
    }
  }

  // 3. Crew: the same kinds of trait as parts, with no bay.
  for (const { id, as } of actingCrew(car.crew)) {
    const stack = car.stacks[as] ?? 0
    for (const t of CREW[as].traits ?? []) {
      const e = t.effect
      if (!isActive(t.when, { ...live, stack })) continue
      const v = scaled(t, car, -1, ctx.streak, ctx.pos, stack)
      if (e.kind === 'mult' && v !== 0) {
        const m = v > 0 ? v * surge : v
        mult += m
        push({ kind: 'crew', id }, `${m > 0 ? '+' : ''}${fmt(m)} Boost`, m < 0 ? 'bad' : 'mult')
      } else if (e.kind === 'xmult' && v !== 1) {
        mult *= v
        push({ kind: 'crew', id }, `×${fmt(v)} Boost`, 'xmult')
      } else if (e.kind === 'base' && v !== 0) {
        chips += v * wf
        push({ kind: 'crew', id }, `+${fmt(v)} Base`, 'chips')
      } else if (e.kind === 'stat' && e.stat === stat && v !== 0) {
        chips += v * wf
        push({ kind: 'crew', id }, `${v > 0 ? '+' : ''}${v} ${STAT_NAME[e.stat]}`, v < 0 ? 'bad' : 'chips')
      }
    }
  }

  // 4. The driver's perks, the same way.
  for (const id of car.perks) {
    const target: StepTarget = { kind: 'perk', id }
    const { name } = PERK[id]
    for (const t of PERK[id].traits ?? []) {
      const e = t.effect
      if (!isActive(t.when, live)) continue
      const v = scaled(t, car, -1, ctx.streak, ctx.pos)
      if (e.kind === 'mult' && v !== 0) {
        const m = v * surge
        mult += m
        push(target, `${name} +${fmt(m)} Boost`, 'mult')
      } else if (e.kind === 'xmult') {
        mult *= v
        push(target, `${name} ×${fmt(v)} Boost`, 'xmult')
      } else if (e.kind === 'base' && v !== 0) {
        chips += v * wf
        push(target, `${name} +${fmt(v)} Base`, 'chips')
      }
    }
    if (improvised && PERK[id].improvise) push(target, 'IMPROVISED', 'info')
    if (match && !improvised && PERK[id].fitsIn?.includes(ctx.weather) && !cardFits(ctx.card, ctx.section)) push(target, `${name}: every card fits`, 'info')
  }

  // 5. The driving card.
  const f = cardFactor(ctx.card, match, { leading: ctx.pos === 1, weather: ctx.weather })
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

  // 6. Car condition.
  const C = RULES.condition
  if (condition <= 0) {
    mult *= C.brokenFactor
    push({ kind: 'condition' }, `BROKEN ×${fmt(C.brokenFactor)}`, 'bad')
  } else if (condition < C.damagedBelow && !perkWith(car.perks, 'steady')) {
    mult *= C.damagedFactor
    push({ kind: 'condition' }, `DAMAGED ×${fmt(C.damagedFactor)}`, 'bad')
  }

  mult = Math.max(0.1, mult)
  const pace = Math.max(0, Math.round(chips * mult))

  let wear = baseWear(reliability) + extraWear
  if (!proof && !perkWith(car.perks, 'calmWear')) wear *= WEATHER[ctx.weather].wear
  // A card that does not fit the section is hard on the car.
  wear = Math.round(wear + card.wear * (perkWith(car.perks, 'cardWear')?.cardWear ?? 1) + (match || adaptable ? 0 : RULES.wear.miss))
  let after = condition - wear
  after += crewBonus(car.crew, 'repair')
  if (ctx.sec === ctx.perLap - 1) after += perkWith(car.perks, 'lapRepair')?.lapRepair ?? 0
  after = Math.max(0, Math.min(100, after))

  return { steps, chips: Math.round(chips), mult: Math.round(mult * 100) / 100, pace, wear, match, improvised, conditionBefore: condition, conditionAfter: after, reliability }
}
