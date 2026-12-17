import { topDialog } from '../ui/top-dialog'
import { type PadBtn } from './pad-btn'
import { padHandler } from './pad-handler'
import { subjects } from './subjects'
import { cursor } from './cursor'
import { syncCursor } from './sync-cursor'

const overlayOpen = () => !!topDialog()

/** A face button: the screen's own action first, then a plain click on the focused element. */
export const pressCursor = (btn: Exclude<PadBtn, 'b'>) => {
  syncCursor()
  const subject = cursor.focusEl ? subjects.get(cursor.focusEl) ?? null : null
  const handler = padHandler()
  // Screen actions apply only when no dialog is covering the screen.
  const done = handler && !overlayOpen() ? handler(btn, subject) : false
  if (done) {
    cursor.follow = done === 'follow'
    requestAnimationFrame(syncCursor)
    return
  }
  if (btn !== 'a' || !cursor.focusEl) return
  cursor.focusEl.click()
  requestAnimationFrame(syncCursor)
}
