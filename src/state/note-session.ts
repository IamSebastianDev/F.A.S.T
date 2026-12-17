import { PLAYER_ID } from '../game/player-id'
import { PART } from '../game/defs/part'
import { TRACKS } from '../game/defs/tracks'
import { legendOf } from '../game/season/legend-of'
import { roundOf } from '../game/season/round-of'
import { kindOf } from '../game/season/kind-of'
import { type Run } from '../game/season/run'
import { type SessionResult } from '../game/season/session-result'
import { trackOf } from '../game/season/track-of'
import { settings } from '../settings'
import { achievements } from './achievements'
import { type Progress } from './progress'
import { reportFacts } from './report-facts'
import { saveProgress } from './save-progress'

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
  saveProgress(record)

  reportFacts({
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
  reportFacts({ on: 'weekend-flawless', sessions: record.flawlessWeekends[weekendKey] })
  reportFacts({ on: 'tracks', raced: record.tracks.length, total: TRACKS.length })

  // A legend beaten in their race.
  const legend = legendOf(before)
  if (legend && kindOf(before) === 'RACE' && place === 1) {
    const style = legend.style
    reportFacts({ on: 'legend', beaten: roundOf(before), ownWeather: style.kind === 'weather' && r.weather.includes(style.weather) })
  }
}
