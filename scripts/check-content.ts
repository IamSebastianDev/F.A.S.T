// Content check: `npm run check:content`, part of `npm run check`. The game loads its JSON content with type casts,
// so a typo there would only show up in play. This reads every file and checks each kind, key and reference against
// the types and against the other files. It exits non-zero and lists every problem it finds.
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import achievements from '../src/content/achievements.json'
import cards from '../src/content/cards.json'
import coach from '../src/content/coach.json'
import crew from '../src/content/crew.json'
import defects from '../src/content/defects.json'
import drivers from '../src/content/drivers.json'
import legends from '../src/content/legends.json'
import modifiers from '../src/content/modifiers.json'
import music from '../src/content/music.json'
import parts from '../src/content/parts.json'
import perks from '../src/content/perks.json'
import rules from '../src/content/rules.json'
import sections from '../src/content/sections.json'
import stats from '../src/content/stats.json'
import tracks from '../src/content/tracks.json'
import weather from '../src/content/weather.json'
import { type AchievementWhen } from '../src/game/defs/achievement-when'
import { type LegendStyle } from '../src/game/defs/legend-style'
import { type Unlock } from '../src/game/defs/unlock'
import { type Effect } from '../src/game/defs/effect'
import { type Stack } from '../src/game/defs/stack'
import { type Per } from '../src/game/defs/per'
import { type When } from '../src/game/defs/when'
import { SPRITES } from '../src/ui/sprites'
import { buildPath } from '../src/track/circuit/build-path'
import { ROAD } from '../src/track/circuit/road'

/** A list of every member of a union: the compiler rejects it if one is missing or unknown. */
const every = <T extends string>() => <const L extends readonly T[]>(list: L & ([T] extends [L[number]] ? unknown : 'is missing a member')) => list as readonly T[]

const EFFECTS = every<Effect['kind']>()(['stat', 'base', 'mult', 'xmult', 'money', 'wear', 'weatherproof', 'amp'])
const PERS = every<Per>()(['engine', 'part', 'defect', 'money5', 'before', 'after', 'streak', 'kind', 'ahead', 'empty', 'modded', 'stack'])
const UNLOCKS = every<Unlock['kind']>()(['breakdown', 'category', 'money', 'win'])
const STYLES = every<LegendStyle['kind']>()(['clean', 'wall', 'steady', 'gambler', 'chaser', 'weather', 'section', 'lap', 'quali'])
const MOMENTS = every<AchievementWhen['on']>()(['session', 'section', 'legend', 'weekend', 'weekend-flawless', 'season', 'car', 'traits', 'tracks', 'seen'])
const LAPS = every<NonNullable<When['lap']>>()(['first', 'final', 'odd', 'late'])
const POSITIONS = every<NonNullable<When['pos']>>()(['lead', 'chase', 'last'])
const STATES = every<NonNullable<When['state']>>()(['damaged', 'healthy'])
const BAYS = every<NonNullable<When['bay']>>()(['first', 'last'])
/** Modifier ids the scoring knows what to do with. */
const PART_MODIFIERS = ['pristine', 'allround', 'stripped', 'gilded', 'compact', 'reinforced']
const CARD_MODIFIERS = ['mastered', 'adaptable']

const problems: string[] = []
const check = (ok: unknown, where: string, what: string) => {
  if (!ok) problems.push(`${where}: ${what}`)
}
const oneOf = (value: unknown, allowed: readonly string[], where: string, what: string) =>
  check(typeof value === 'string' && allowed.includes(value), where, `${what} "${String(value)}" is not one of ${allowed.join(', ')}`)
const unique = (list: { id: string }[], file: string) => {
  const seen = new Set<string>()
  for (const { id } of list) {
    check(!seen.has(id), file, `id "${id}" is used twice`)
    seen.add(id)
  }
}

const WEATHERS = Object.keys(weather)
const SECTIONS = Object.keys(sections)
const STATS = Object.keys(stats)
const PERF = STATS.filter((s) => s !== 'reliability')
const CATEGORIES = Object.keys(rules.categoryColor)
const RARITIES = Object.keys(rules.rarityColor)
const CARD_IDS = cards.map((c) => c.id)
const PART_IDS = parts.map((p) => p.id)

type AnyTrait = { effect: { kind: string; stat?: string; amount?: number }; when?: Record<string, unknown>; per?: string; cap?: number }

const traitCheck = (t: AnyTrait, where: string) => {
  oneOf(t.effect?.kind, EFFECTS, where, 'effect kind')
  if (t.effect?.kind === 'stat') oneOf(t.effect.stat, STATS, where, 'stat')
  if (t.effect?.kind !== 'weatherproof') check(typeof t.effect?.amount === 'number', where, 'effect has no amount')
  if (t.per != null) oneOf(t.per, PERS, where, 'per')
  const w = t.when ?? {}
  for (const k of Object.keys(w)) oneOf(k, ['weather', 'lap', 'pos', 'state', 'bay', 'after', 'section', 'match', 'opening', 'quali', 'every'], where, 'condition')
  for (const x of (w.weather as string[] | undefined) ?? []) oneOf(x, WEATHERS, where, 'weather')
  for (const x of (w.section as string[] | undefined) ?? []) oneOf(x, SECTIONS, where, 'section')
  if (w.lap != null) oneOf(w.lap, LAPS, where, 'lap')
  if (w.pos != null) oneOf(w.pos, POSITIONS, where, 'position')
  if (w.state != null) oneOf(w.state, STATES, where, 'state')
  if (w.bay != null) oneOf(w.bay, BAYS, where, 'bay')
  if (w.after != null) oneOf(w.after, CATEGORIES, where, 'category')
}

// Parts and defects.
unique(parts, 'parts.json')
for (const p of parts as unknown as { id: string; category: string; rarity: string; cost: number; traits: AnyTrait[]; unlock?: Record<string, unknown> }[]) {
  const at = `parts.json ${p.id}`
  oneOf(p.category, CATEGORIES, at, 'category')
  oneOf(p.rarity, RARITIES, at, 'rarity')
  check(p.cost > 0, at, 'cost must be above 0')
  check(p.traits.length > 0, at, 'has no traits')
  p.traits.forEach((t, i) => traitCheck(t, `${at} trait ${i}`))
  if (p.unlock) {
    oneOf(p.unlock.kind, UNLOCKS, at, 'unlock kind')
    if (p.unlock.kind === 'win') oneOf(p.unlock.weather, WEATHERS, at, 'unlock weather')
  }
}
unique(defects, 'defects.json')
for (const d of defects as unknown as { id: string; trait: AnyTrait }[]) traitCheck(d.trait, `defects.json ${d.id}`)

// Cards, crew, drivers.
unique(cards, 'cards.json')
for (const c of cards as unknown as { id: string; icon: string; fits: string | string[]; factor: number }[]) {
  const at = `cards.json ${c.id}`
  check(!c.id.includes(':'), at, 'card ids cannot contain ":" (it marks a modified card)')
  check(c.icon in SPRITES, at, `sprite "${c.icon}" does not exist`)
  if (c.fits !== 'any') for (const s of c.fits as string[]) oneOf(s, SECTIONS, at, 'section')
  check(typeof c.factor === 'number', at, 'factor must be a number')
}
unique(crew, 'crew.json')
const STACKS = every<Stack['on']>()(['fit', 'flawless', 'section', 'sell', 'race'])
for (const c of crew as unknown as { id: string; rarity: string; traits?: AnyTrait[]; stack?: { on: string }; again?: { category?: string; rarity?: string } }[]) {
  ;(c.traits ?? []).forEach((t, i) => traitCheck(t, `crew.json ${c.id} trait ${i}`))
  oneOf(c.rarity, RARITIES, `crew.json ${c.id}`, 'rarity')
  if (c.stack) oneOf(c.stack.on, STACKS, `crew.json ${c.id}`, 'stack event')
  else check(!(c.traits ?? []).some((t) => t.per === 'stack' || t.when?.every), `crew.json ${c.id}`, 'counts stacks but has none')
  if (c.again?.category) oneOf(c.again.category, CATEGORIES, `crew.json ${c.id}`, 'category')
  if (c.again?.rarity) oneOf(c.again.rarity, RARITIES, `crew.json ${c.id}`, 'rarity')
}
unique(perks, 'perks.json')
for (const p of perks as unknown as { id: string; icon: string; traits?: AnyTrait[]; fitsIn?: string[] }[]) {
  const at = `perks.json ${p.id}`
  check(p.icon in SPRITES, at, `sprite "${p.icon}" does not exist`)
  check(Object.keys(p).some((k) => !['id', 'name', 'icon', 'color', 'text'].includes(k)), at, 'does nothing')
  ;(p.traits ?? []).forEach((t, i) => traitCheck(t, `${at} trait ${i}`))
  for (const w of p.fitsIn ?? []) oneOf(w, WEATHERS, at, 'weather')
}
unique([...drivers, ...legends], 'drivers.json + legends.json')
for (const d of [...drivers, ...legends] as unknown as { id: string; profile: Record<string, number> }[]) {
  for (const s of PERF) check(typeof d.profile[s] === 'number', `${d.id}`, `profile has no ${s}`)
}

// Legends.
for (const l of legends as unknown as { id: string; style: Record<string, unknown>; lines: Record<string, string> }[]) {
  const at = `legends.json ${l.id}`
  oneOf(l.style.kind, STYLES, at, 'style')
  if (l.style.kind === 'weather') oneOf(l.style.weather, WEATHERS, at, 'style weather')
  if (l.style.kind === 'section') oneOf(l.style.section, SECTIONS, at, 'style section')
  for (const line of ['intro', 'win', 'lose']) check(l.lines?.[line], at, `no ${line} line`)
}
check(legends.length >= rules.legends.rounds, 'legends.json', `needs at least ${rules.legends.rounds} legends for the ladder`)
check(rules.legends.curve.length === rules.legends.rounds, 'rules.json legends', 'one curve value per round')

// Tracks and sections.

/** Separate stretches of road must not touch, even with the wide kerb of the section being driven, and a little room. */
const MIN_GAP = ROAD.LIVE_KERB_WIDTH + 3
/** A turn must leave the wide kerb's inner edge some radius of its own, or the kerb folds into a notch or spike. */
const MIN_RADIUS = ROAD.LIVE_KERB_WIDTH / 2 + 2
/** Points sampled around the lap; how far along it two must be to count as separate stretches; and the span a bend is judged over. */
const SAMPLES = 1200
const SEPARATE = 45
const BEND_SPAN = 2.5

/** The closest two separate stretches of a drawn track come, and its tightest turn. */
const roadShape = (corners: [number, number][]) => {
  const path = buildPath(corners)
  const pts = Array.from({ length: SAMPLES }, (_, i) => path.at(i / SAMPLES))
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])
  const step = pts.reduce((sum, p, i) => sum + dist(p, pts[(i + 1) % SAMPLES]), 0) / SAMPLES
  let gap = Infinity
  for (let i = 0; i < SAMPLES; i += 2) {
    for (let j = i + 2; j < SAMPLES; j += 2) {
      if (Math.min(j - i, SAMPLES - (j - i)) * step >= SEPARATE) gap = Math.min(gap, dist(pts[i], pts[j]))
    }
  }
  // The radius of the circle through each point and its neighbours BEND_SPAN along the road either side.
  const k = Math.max(1, Math.round(BEND_SPAN / step))
  let radius = Infinity
  for (let i = 0; i < SAMPLES; i++) {
    const [a, b, c] = [pts[(i - k + SAMPLES) % SAMPLES], pts[i], pts[(i + k) % SAMPLES]]
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2
    if (area > 1e-6) radius = Math.min(radius, (dist(a, b) * dist(b, c) * dist(c, a)) / (4 * area))
  }
  return { gap, radius }
}

unique(tracks, 'tracks.json')
for (const t of tracks as unknown as { id: string; sections: string[]; weather: string[]; path: number[][] }[]) {
  const at = `tracks.json ${t.id}`
  for (const s of t.sections) oneOf(s, SECTIONS, at, 'section')
  for (const w of t.weather) oneOf(w, WEATHERS, at, 'weather')
  check(t.path.every((pt) => pt.length === 2), at, 'path points need x and y')
  const { gap, radius } = roadShape(t.path as [number, number][])
  check(gap >= MIN_GAP, at, `two stretches of road come within ${gap.toFixed(1)} of each other, under ${MIN_GAP}: their kerbs touch`)
  check(radius >= MIN_RADIUS, at, `a turn has a radius of ${radius.toFixed(1)}, under ${MIN_RADIUS}: its kerb folds into a spike`)
}
check(tracks.length >= rules.weekends + rules.legends.rounds, 'tracks.json', 'not enough tracks for a season and the ladder without repeats')
for (const [id, s] of Object.entries(sections)) {
  oneOf(s.stat, PERF, `sections.json ${id}`, 'stat')
  oneOf(s.rivalCard, CARD_IDS, `sections.json ${id}`, 'rival card')
  check(s.icon in SPRITES, `sections.json ${id}`, `sprite "${s.icon}" does not exist`)
}

// Modifiers, achievements, coach, music, rules.
unique(modifiers.parts, 'modifiers.json parts')
unique(modifiers.cards, 'modifiers.json cards')
for (const m of modifiers.parts as unknown as { id: string; price?: number; traits?: AnyTrait[] }[]) {
  oneOf(m.id, PART_MODIFIERS, 'modifiers.json parts', 'modifier the scoring knows')
  check((m.price ?? 0) > 0, `modifiers.json ${m.id}`, 'has no price for tuning')
  ;(m.traits ?? []).forEach((t, i) => traitCheck(t, `modifiers.json ${m.id} trait ${i}`))
}
for (const m of [...modifiers.parts, ...modifiers.cards]) check(m.short.length <= 22, `modifiers.json ${m.id}`, 'its short text does not fit on a tile')
for (const m of modifiers.cards) oneOf(m.id, CARD_MODIFIERS, 'modifiers.json cards', 'modifier the scoring knows')
unique(achievements, 'achievements.json')
for (const a of achievements as unknown as { id: string; when: Record<string, unknown> }[]) {
  oneOf(a.when.on, MOMENTS, `achievements.json ${a.id}`, 'moment')
  if (typeof a.when.weather === 'string') oneOf(a.when.weather, WEATHERS, `achievements.json ${a.id}`, 'weather')
  if (typeof a.when.rarityAtMost === 'string') oneOf(a.when.rarityAtMost, RARITIES, `achievements.json ${a.id}`, 'rarity')
}
for (const [id, line] of Object.entries(coach.lines as Record<string, { then?: string }>)) {
  if (line.then) check(line.then in coach.lines, `coach.json ${id}`, `then "${line.then}" is not a line`)
}
const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
for (const m of music) check(existsSync(publicDir + m.file), `music.json ${m.id}`, `file public/${m.file} does not exist`)
for (const id of [...rules.starterDeck, rules.rivals.defendCard, rules.rivals.draftCard, ...rules.rivals.missCards]) oneOf(id, CARD_IDS, 'rules.json', 'card')
check(rules.rivals.curve.length === rules.weekends, 'rules.json rivals', 'one curve value per weekend')
check(PART_IDS.length === new Set(PART_IDS).size, 'parts.json', 'duplicate ids')

if (problems.length) {
  console.error(`Content check: ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.log('Content check: all content is consistent.')
