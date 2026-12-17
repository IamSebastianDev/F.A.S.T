import { subjectKey } from '../state/subject-key'
import { subjects } from './subjects'
import { center } from './center'
import { cursor } from './cursor'
import { focus } from './focus'
import { items } from './items'
import { scope } from './scope'

const MAIN_BUTTON = '.btn.go:not(.slot-go)'

const nearest = (list: HTMLElement[], to: DOMRect): HTMLElement | null => {
  const [x, y] = center(to)
  const distance = (el: HTMLElement) => {
    const [cx, cy] = center(el.getBoundingClientRect())
    return Math.hypot(cx - x, cy - y)
  }
  return list.reduce<HTMLElement | null>((best, el) => (!best || distance(el) < distance(best) ? el : best), null)
}

/** Keep the cursor on something sensible as screens and regions re-render. */
export const syncCursor = () => {
  const sc = scope()
  if (!sc) return

  // A new screen or dialog: start on its main button.
  if (sc !== cursor.lastScope) {
    cursor.lastScope = sc
    cursor.wantGo = false
    focus(sc.querySelector<HTMLElement>(`${MAIN_BUTTON}, .pad-first`) ?? items(sc)[0] ?? null, true)
    return
  }

  // Still on a live element: nothing to repair.
  if (cursor.focusEl?.isConnected && sc.contains(cursor.focusEl) && !cursor.focusEl.classList.contains('dim')) {
    cursor.lastRect = cursor.focusEl.getBoundingClientRect()
    cursor.wantGo = false
    return
  }

  // The focused element is gone. Find its replacement, the same item elsewhere, or whatever is closest.
  if (cursor.focusEl?.classList.contains('go')) cursor.wantGo = true
  const list = items(sc)
  const main = cursor.wantGo ? sc.querySelector<HTMLElement>(MAIN_BUTTON) : null
  const same = cursor.follow && cursor.lastKey ? list.find((el) => subjectKey(subjects.get(el) ?? null) === cursor.lastKey) ?? null : null
  const close = !cursor.wantGo && cursor.lastRect ? nearest(list, cursor.lastRect) : null
  const next = main ?? same ?? close
  cursor.follow = false
  if (next) cursor.wantGo = false
  cursor.focusEl?.classList.remove('pad-focus')
  cursor.focusEl = null
  focus(next, true)
}
