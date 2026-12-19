import { blankProfile } from '../../src/game/career/blank-profile'
import { K } from '../../src/game/career/k'
import { unlockedProfile } from '../../src/game/career/unlocked-profile'
import { DEFAULT_CAR } from '../../src/game/defs/default-car'
import { PLAYER_ID } from '../../src/game/player-id'
import { advance } from '../../src/game/season/advance'
import { finishSession } from '../../src/game/season/finish-session'
import { kindOf } from '../../src/game/season/kind-of'
import { newRun } from '../../src/game/season/new-run'
import { type Stats } from '../../src/game/stats/stats'
import { drive } from './drive'
import { pickPerk } from './pick-perk'
import { simpleShop } from './simple-shop'
import { smartShop, type Habits } from './smart-shop'

/** Who plays: `habits` makes it the bot that shops properly; without them it buys the priciest part. */
export type Player = { name: string; habits?: Habits; unlocked?: boolean }

/** One race: where the player finished, and their pace against the car that went out (or would have). */
export type Race = { place: number; field: number; pace: number; rivals: number; margin: number }
export type Season = { won: boolean; races: Race[]; stats: Stats; parts: string[]; crew: string[] }

/** One season in a new career, start to finish. The ladder after the title is not played. */
export const playSeason = (seed: number, player: Player): Season => {
  let profile = player.unlocked ? unlockedProfile() : blankProfile()
  K.use(profile)
  let run = newRun(seed, DEFAULT_CAR)
  const races: Race[] = []
  while (run.stage !== 'over' && run.stage !== 'champion') {
    if (run.stage === 'perks') run = pickPerk(run, !!player.habits)
    run = { ...run, stage: 'shop' }
    run = player.habits ? smartShop(run, player.habits) : simpleShop(run)
    const result = drive(run, !!player.habits && !player.habits.skip?.includes('planning'))
    if (kindOf(run) === 'RACE') {
      const sections = result.plays.length
      const totals = result.totals!
      const others = Object.entries(totals).filter(([id]) => id !== PLAYER_ID).map(([, t]) => t)
      races.push({
        place: result.order.indexOf(PLAYER_ID) + 1,
        field: result.order.length,
        pace: totals[PLAYER_ID] / sections,
        rivals: others.reduce((a, b) => a + b, 0) / others.length / sections,
        margin: totals[PLAYER_ID] / Math.min(...others),
      })
    }
    const settled = finishSession({ ...run, stage: 'session' }, result, profile)
    profile = settled.profile
    K.use(profile)
    run = advance(settled.run)
  }
  return { won: run.stage === 'champion', races, stats: run.stats, parts: run.parts.map((p) => p.defId), crew: run.crew }
}
