import { PART } from '../game/defs/part'
import { type Run } from '../game/season/run'
import { K } from '../game/career/k'
import { checkUnlocks } from '../game/season/unlocks'
import { sfx } from '../fx/sfx'
import { shake } from './shake'
import { toast } from './toast'
import { run } from './run'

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
  const { unlocked, profile } = checkUnlocks(next, K.profile())
  for (const id of unlocked) {
    toast({ kind: 'unlock', label: 'NEW TECHNOLOGY', title: PART[id].name, text: 'Now in the shop.' })
    sfx.discover()
  }
  // The profile and the run are stored together: the run's autosave writes both.
  if (unlocked.length) K.replace(profile, true)
  run.set(next)
  return true
}
