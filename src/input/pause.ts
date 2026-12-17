import { acknowledge, coachLine } from '../coach/coach'
import { sfx } from '../fx/sfx'
import { archiveOpen, menuOpen, settingsOpen, strategyView } from '../state/overlays'
import { run } from '../state/run'
import { selected } from '../state/subject'

/** Stages with a pause menu. */
const PAUSABLE = ['shop', 'session', 'overview', 'results']

/** Close the topmost thing that is open. Returns false when there was nothing to close. */
export const back = (): boolean => {
  const closers: [() => unknown, () => void][] = [
    // Gus is answered first, so Back works as OK on the radio.
    [coachLine, acknowledge],
    [settingsOpen, () => settingsOpen.set(false)],
    [strategyView, () => strategyView.set(null)],
    [archiveOpen, () => archiveOpen.set(false)],
    [menuOpen, () => menuOpen.set(false)],
    [selected, () => selected.set(null)],
  ]
  const open = closers.find(([isOpen]) => isOpen())
  if (!open) return false
  open[1]()
  sfx.click()
  return true
}

/** Start / Esc: close what is open, or open the pause menu. */
export const pause = () => {
  if (back()) return
  if (!PAUSABLE.includes(run()?.stage ?? '')) return
  sfx.click()
  menuOpen.set(true)
}
