import { sfx } from '../fx/sfx'
import { menuOpen } from '../state/menu-open'
import { run } from '../state/run'
import { back } from './back'

/** Stages with a pause menu. */
const PAUSABLE = ['shop', 'session', 'overview', 'perks', 'results']

/** Start / Esc: close what is open, or open the pause menu. */
export const pause = () => {
  if (back()) return
  if (!PAUSABLE.includes(run()?.stage ?? '')) return
  sfx.click()
  menuOpen.set(true)
}
