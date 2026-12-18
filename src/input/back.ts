import { acknowledge } from '../coach/acknowledge'
import { coachLine } from '../coach/coach-line'
import { sfx } from '../fx/sfx'
import { archiveOpen } from '../state/archive-open'
import { careerSetup } from '../state/career-setup'
import { openDropdown } from '../state/open-dropdown'
import { menuOpen } from '../state/menu-open'
import { seasonSetupOpen } from '../state/season-setup-open'
import { settingsOpen } from '../state/settings-open'
import { statsOpen } from '../state/stats-open'
import { strategyView } from '../state/strategy-view'
import { selected } from '../state/selected'

/** Close the topmost thing that is open. Returns false when there was nothing to close. */
export const back = (): boolean => {
  const closers: [() => unknown, () => void][] = [
    // Gus is answered first, so Back works as OK on the radio.
    [coachLine, acknowledge],
    [openDropdown, () => openDropdown()?.()],
    [settingsOpen, () => settingsOpen.set(false)],
    [strategyView, () => strategyView.set(null)],
    [archiveOpen, () => archiveOpen.set(false)],
    [statsOpen, () => statsOpen.set(false)],
    [() => careerSetup() != null, () => careerSetup.set(null)],
    [seasonSetupOpen, () => seasonSetupOpen.set(false)],
    [menuOpen, () => menuOpen.set(false)],
    [selected, () => selected.set(null)],
  ]
  const open = closers.find(([isOpen]) => isOpen())
  if (!open) return false
  open[1]()
  sfx.click()
  return true
}
