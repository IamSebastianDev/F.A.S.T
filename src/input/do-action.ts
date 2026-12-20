import { type Action } from './action'
import { actionHandler } from './action-handler'
import { subjects } from './subjects'
import { cursor } from './cursor'
import { scope } from './scope'
import { tabSwitchers } from './tab-switchers'
import { syncCursor } from './sync-cursor'

/** An action: the screen's or dialog's in front first; a confirm nobody takes is a plain click on the focused element. */
export const doAction = (action: Action) => {
  syncCursor()
  if (action === 'previous' || action === 'next') {
    const front = scope()
    const tabs = tabSwitchers().find((s) => front?.contains(s.el))
    if (tabs) return tabs.step(action === 'previous' ? -1 : 1)
  }
  const subject = cursor.focusEl ? subjects.get(cursor.focusEl) ?? null : null
  const handler = actionHandler()
  const done = handler ? handler(action, subject) : false
  if (done) {
    cursor.follow = done === 'follow'
    requestAnimationFrame(syncCursor)
    return
  }
  if (action !== 'confirm' || !cursor.focusEl) return
  cursor.focusEl.click()
  requestAnimationFrame(syncCursor)
}
