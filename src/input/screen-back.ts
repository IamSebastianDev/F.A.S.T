import { sfx } from '../fx/sfx'
import { closeSlot } from '../state/close-slot'
import { goToStage } from '../state/go-to-stage'
import { quitToHq } from '../state/quit-to-hq'
import { screenKey } from '../state/screen-key'
import { screenOf } from '../state/screen-of'

/**
 * Back on a screen with nothing open over it: one step back where there is one. The garage goes back to the
 * overview, Team HQ to the careers, and the end of a run to Team HQ. Returns false where there is no step back.
 */
export const screenBack = (): boolean => {
  switch (screenOf(screenKey())) {
    case 'shop':
      goToStage('overview')()
      break
    case 'hq':
      closeSlot()
      break
    case 'over':
    case 'champion':
    case 'legend':
      quitToHq()
      break
    default:
      return false
  }
  sfx.click()
  return true
}
