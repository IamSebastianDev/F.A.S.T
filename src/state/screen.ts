import { combined } from '@grainular/grains'
import { type Scene } from '../fx/music'
import { advance } from '../game/season/advance'
import { finishSession } from '../game/season/finish-session'
import { startLadder } from '../game/season/legends'
import { type Run, type SessionResult } from '../game/season/run'
import { pick } from '../ui/pick'
import { noteSession } from './achievements'
import { slot } from './career'
import { run } from './run'

export type ScreenName = 'title' | 'hq' | 'overview' | 'shop' | 'session' | 'over' | 'champion' | 'legend'

/** Which screen a stage shows. A session stays mounted while its results are showing. */
const SCREEN: Record<Run['stage'], ScreenName> = {
  overview: 'overview',
  shop: 'shop',
  session: 'session',
  results: 'session',
  over: 'over',
  champion: 'champion',
  legend: 'legend',
}

/** One key per mounted screen: the screen, and the session it belongs to. */
export const screenKey = pick(combined([slot, run]), ([open, r]) => {
  if (open == null) return 'title'
  if (!r) return 'hq'
  return `${SCREEN[r.stage]}:${r.weekend}:${r.sessionIdx}`
})

/** The screen a key stands for. */
export const screenOf = (key: string) => key.split(':')[0] as ScreenName

/** Which music goes with each screen. */
export const SCENE: Record<ScreenName, Scene> = {
  title: 'menu',
  hq: 'menu',
  over: 'menu',
  champion: 'menu',
  legend: 'menu',
  overview: 'garage',
  shop: 'garage',
  session: 'race',
}

const step = (next: (r: Run) => Run) => run.update((r) => (r ? next(r) : r))

/** On from the overview or the results to whatever comes next in the season. */
export const advanceSeason = () => step(advance)

/** Move the season to another stage, e.g. from the garage to the session. */
export const goToStage = (stage: Run['stage']) => () => step((r) => ({ ...r, stage }))

/** After the title: take on the legends. */
export const takeOnLegends = () => step(startLadder)

/** A session is over: book its result, and see what it earned. */
export const finishRun = (result: SessionResult) => {
  // Recorded first, so the season's end already counts this session.
  const before = run()
  if (before) noteSession(before, result)
  step((r) => finishSession(r, result))
}
