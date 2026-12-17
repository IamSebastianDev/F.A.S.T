import { subjectKey } from '../state/subject-key'
import { subjects } from './subjects'
import { center } from './center'
import { cursor } from './cursor'
import { focus } from './focus'
import { groupItem } from './group-item'
import { items } from './items'
import { scope } from './scope'

const nearest = (list: HTMLElement[], to: DOMRect): HTMLElement | null => {
  const [x, y] = center(to)
  const distance = (el: HTMLElement) => {
    const [cx, cy] = center(el.getBoundingClientRect())
    return Math.hypot(cx - x, cy - y)
  }
  return list.reduce<HTMLElement | null>((best, el) => (!best || distance(el) < distance(best) ? el : best), null)
}

/** Where a scope starts: where a remembering group left off, else its start item, else its first item. */
const startOf = (sc: Element): HTMLElement | null => {
  const list = items(sc)
  const remembered = sc.querySelector<HTMLElement>('[data-nav-remember]')
  const at = remembered?.dataset.navGroup ? cursor.memory.get(remembered.dataset.navGroup) : undefined
  if (remembered && at != null && at >= 0) {
    const back = items(remembered)[at]
    if (back) return back
  }
  return list.find((el) => el.closest('[data-nav-start]')) ?? list[0] ?? null
}

/** Keep the cursor on something sensible as screens and regions re-render. */
export const syncCursor = () => {
  const sc = scope()
  if (!sc) return

  // A new screen or dialog: start where it says. Closing a dialog goes back to where the cursor was on the screen.
  if (sc !== cursor.lastScope) {
    const leaving = cursor.lastScope
    if (leaving?.classList.contains('screen') && cursor.focusEl && leaving.contains(cursor.focusEl)) cursor.onScreen = cursor.focusEl
    cursor.lastScope = sc
    cursor.home = null
    const toScreen = sc.classList.contains('screen')
    const back = toScreen ? cursor.onScreen : null
    if (toScreen) cursor.onScreen = null
    const returning = back?.isConnected && sc.contains(back) && !back.closest('[data-nav-off]')
    focus(returning ? back : startOf(sc), true)
    return
  }

  // Pushed out of a home group, and not moved since: back as soon as the group has something.
  if (cursor.home) {
    const back = groupItem(sc, cursor.home)
    if (back) {
      cursor.home = null
      if (back !== cursor.focusEl) focus(back, true)
      return
    }
  }

  // Still on a live element: nothing to repair.
  const live = cursor.focusEl
  if (live?.isConnected && sc.contains(live) && !live.closest('[data-nav-off]')) {
    cursor.lastRect = live.getBoundingClientRect()
    return
  }

  // The focused element is gone. Out of a home group, the cursor waits with nothing focused until the group is
  // back (or the player moves). Otherwise it takes the same item elsewhere, or whatever is closest.
  if (cursor.inHome) {
    cursor.home = cursor.inHome
    if (live && !live.isConnected) {
      cursor.focusEl?.classList.remove('pad-focus')
      cursor.focusEl = null
      focus(null)
      return
    }
  }
  if (cursor.home && !cursor.focusEl) return
  const list = items(sc)
  const same = cursor.follow && cursor.lastKey ? (list.find((el) => subjectKey(subjects.get(el) ?? null) === cursor.lastKey) ?? null) : null
  const close = cursor.lastRect ? nearest(list, cursor.lastRect) : null
  cursor.follow = false
  cursor.focusEl?.classList.remove('pad-focus')
  cursor.focusEl = null
  focus(same ?? close, true)
}
