import { grain } from '@grainular/grains'
import { PART } from '../game/defs/parts'
import { type Run } from '../game/season/run'
import { checkUnlocks } from '../game/season/unlocks'
import { sfx } from '../fx/sfx'
import { shake } from './shake'
import { toast } from './toasts'

/** The current season; null on the title screen and at team HQ. */
export const run = grain<Run | null>(null)

/** Apply a run transition. Returns false (with a buzz) when the move is not allowed. */
export const act = (fn: (r: Run) => Run | null, sound?: () => void): boolean => {
  const cur = run()
  if (!cur) return false
  const next = fn(cur)
  if (!next) {
    sfx.error()
    shake()
    return false
  }
  sound?.()
  for (const id of checkUnlocks(next)) {
    toast(`New technology unlocked: ${PART[id].name}`)
    sfx.discover()
  }
  run.set(next)
  return true
}
