// Achievements belong to the player, not a career: one record for every save slot, kept on its own.
import { grain } from '@grainular/grains'
import { earnedBy, type Facts } from '../game/achievements/check'
import { K } from '../game/career/profile'
import { PLAYER_ID } from '../game/constants'
import { PART, PARTS } from '../game/defs/parts'
import { TRACKS } from '../game/defs/tracks'
import { legendOf, roundOf } from '../game/season/legends'
import { kindOf, trackOf, type Run, type SessionResult } from '../game/season/run'
import { sfx } from '../fx/sfx'
import { settings } from '../settings'
import { slot } from './career'
import { run } from './run'
import { toast } from './toasts'

const KEY = 'fast.achievements.v1'
const TRAIT_TOTAL = PARTS.reduce((n, part) => n + part.traits.length, 0)

/** What is earned, and the running counts some achievements need across sessions and seasons. */
type Progress = {
  /** Achievement id to when it was earned. */
  earned: { [id: string]: number }
  /** Tracks raced on, in any career. */
  tracks: string[]
  /** The slowest lap speed used in a season, by the season's seed. */
  slowest: { [seed: string]: number }
  /** Flawless sessions in a weekend, by season seed and weekend. */
  flawlessWeekends: { [seedWeekend: string]: number }
  /** Seasons won in a row, by save slot. */
  streaks: { [slot: string]: number }
  /** Seeds of seasons already counted as ended, so a season is only counted once. */
  ended: string[]
}

const blank = (): Progress => ({ earned: {}, tracks: [], slowest: {}, flawlessWeekends: {}, streaks: {}, ended: [] })

const load = (): Progress => {
  try {
    return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return blank()
  }
}

/** The player's achievements. */
export const achievements = grain<Progress>(load())

const save = (next: Progress) => {
  achievements.set(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
}

/** Earn whatever these facts earn, with a toast for each. */
const report = (facts: Facts) => {
  const now = achievements()
  const fresh = earnedBy(facts, (id) => id in now.earned)
  if (!fresh.length) return
  save({ ...now, earned: { ...now.earned, ...Object.fromEntries(fresh.map((a) => [a.id, Date.now()])) } })
  sfx.discover()
  for (const a of fresh) toast(`ACHIEVEMENT · ${a.name}`)
}

/** A section has been scored on track. */
export const noteSection = (boost: number, pace: number) => report({ on: 'section', boost, pace })

/** A session has ended; `before` is the run as it was on track. */
export const noteSession = (before: Run, r: SessionResult) => {
  const seed = String(before.seed)
  const place = r.order.indexOf(PLAYER_ID) + 1
  const grid = before.lastOrder.filter((id) => r.order.includes(id))
  const mine = r.totals?.[PLAYER_ID] ?? 0
  const second = r.totals?.[r.order[1]] ?? 0
  const flawless = r.misses === 0
  const weekendKey = `${seed}:${before.weekend}`

  const now = achievements()
  const record: Progress = {
    ...now,
    tracks: [...new Set([...now.tracks, trackOf(before).id])],
    slowest: { ...now.slowest, [seed]: Math.min(now.slowest[seed] ?? Infinity, settings().speed) },
    flawlessWeekends: { ...now.flawlessWeekends, [weekendKey]: (now.flawlessWeekends[weekendKey] ?? 0) + (flawless ? 1 : 0) },
  }
  save(record)

  report({
    on: 'session',
    session: kindOf(before),
    place,
    flawless,
    ledAll: r.ledAll,
    // Starting last only counts on a full grid, not in a two-car duel.
    fromLast: grid.length > 2 && grid.indexOf(PLAYER_ID) === grid.length - 1,
    margin: place === 1 && mine > 0 ? (mine - second) / mine : Infinity,
    weather: r.weather,
    condition: r.condition,
    categories: before.parts.map((p) => PART[p.defId].category),
  })
  report({ on: 'weekend-flawless', sessions: record.flawlessWeekends[weekendKey] })
  report({ on: 'tracks', raced: record.tracks.length, total: TRACKS.length })

  // A legend beaten in their race.
  const legend = legendOf(before)
  if (legend && kindOf(before) === 'RACE' && place === 1) {
    const style = legend.style
    report({ on: 'legend', beaten: roundOf(before), ownWeather: style.kind === 'weather' && r.weather.includes(style.weather) })
  }
}

/** A season has ended, as champion or knocked out. */
const noteSeason = (r: Run) => {
  const outcome = r.summary?.outcome
  const seed = String(r.seed)
  const now = achievements()
  if ((outcome !== 'champion' && outcome !== 'over') || now.ended.includes(seed)) return
  const key = String(slot() ?? -1)
  const streak = outcome === 'champion' ? (now.streaks[key] ?? 0) + 1 : 0
  save({ ...now, streaks: { ...now.streaks, [key]: streak }, ended: [...now.ended, seed] })
  report({
    on: 'season',
    outcome,
    streak,
    rarities: r.parts.map((p) => PART[p.defId].rarity),
    money: r.money,
    slowestSpeed: now.slowest[String(r.seed)] ?? settings().speed,
  })
}

/** Checks that follow the run as it changes: the weekend, the car, and what the career has found. */
const noteRun = (r: Run | null) => {
  if (!r) return
  report({ on: 'weekend', weekend: r.weekend })
  report({ on: 'car', parts: r.parts.length, deck: r.deck.length })
  report({ on: 'traits', known: K.profile().traits.length, total: TRAIT_TOTAL })
  report({ on: 'seen', seen: PARTS.filter((p) => K.hasSeen(p.id)).length, total: PARTS.length })
  if (r.stage === 'results') noteSeason(r)
}

/** Call once at start. */
export const watchAchievements = () => run.subscribe(noteRun)
