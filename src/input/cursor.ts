// The focus cursor: one highlighted element that moves spatially between tiles and buttons.
import { sfx } from '../fx/sfx'
import { hoverRect, hovered, subjectKey } from '../state/subject'
import { NAV, SCROLL_STEP, SKIPPED } from './constants'
import { padHandler, subjects, type Dir, type PadBtn } from './registry'
import './cursor.css'

let root: HTMLElement | null = null
let focusEl: HTMLElement | null = null
let lastScope: Element | null = null
let lastRect: DOMRect | null = null
let lastKey = ''
/** Keep the cursor on the same item after a move re-renders it. */
let follow = false
/** The cursor was on the main button, and should return to it when it reappears. */
let wantGo = false

const MAIN_BUTTON = '.btn.go:not(.slot-go)'

export const setCursorRoot = (stage: HTMLElement) => {
  root = stage
}
export const cursorTarget = () => (focusEl?.isConnected ? focusEl : null)

/** The topmost dialog, or the screen when none is open. */
const scope = (): Element | null => {
  if (!root) return null
  const top = root.querySelectorAll('.overlay.top')
  if (top.length) return top[top.length - 1]
  const any = root.querySelectorAll('.overlay')
  return any.length ? any[any.length - 1] : root.querySelector('.screen')
}

const overlayOpen = () => !!root?.querySelector('.overlay')

const items = (sc: Element): HTMLElement[] =>
  [...sc.querySelectorAll<HTMLElement>(NAV)].filter((el) => {
    if (SKIPPED.some((cls) => el.classList.contains(cls))) return false
    // A card in the hand is reached through its slot, not its face.
    if (el.classList.contains('tile') && el.closest('.hand-slot')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })

const center = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2] as const

const focus = (el: HTMLElement | null, quiet = false) => {
  if (el === focusEl) return
  focusEl?.classList.remove('pad-focus')
  focusEl = el
  if (!el) {
    hovered.set(null)
    return
  }
  el.classList.add('pad-focus')
  lastRect = el.getBoundingClientRect()
  const subject = subjects.get(el) ?? null
  lastKey = subjectKey(subject)
  hoverRect.set(lastRect)
  hovered.set(subject)
  if (!quiet) sfx.hover()
}

/** Put the cursor away, as when the mouse takes over. */
export const clearCursor = () => {
  focus(null)
  lastScope = null
}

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
  if (sc !== lastScope) {
    lastScope = sc
    wantGo = false
    focus(sc.querySelector<HTMLElement>(`${MAIN_BUTTON}, .pad-first`) ?? items(sc)[0] ?? null, true)
    return
  }

  // Still on a live element: nothing to repair.
  if (focusEl?.isConnected && sc.contains(focusEl) && !focusEl.classList.contains('dim')) {
    lastRect = focusEl.getBoundingClientRect()
    wantGo = false
    return
  }

  // The focused element is gone. Find its replacement, the same item elsewhere, or whatever is closest.
  if (focusEl?.classList.contains('go')) wantGo = true
  const list = items(sc)
  const main = wantGo ? sc.querySelector<HTMLElement>(MAIN_BUTTON) : null
  const same = follow && lastKey ? list.find((el) => subjectKey(subjects.get(el) ?? null) === lastKey) ?? null : null
  const close = !wantGo && lastRect ? nearest(list, lastRect) : null
  const next = main ?? same ?? close
  follow = false
  if (next) wantGo = false
  focusEl?.classList.remove('pad-focus')
  focusEl = null
  focus(next, true)
}

const AXIS: Record<Dir, (dx: number, dy: number) => { along: number; across: number }> = {
  left: (dx, dy) => ({ along: -dx, across: Math.abs(dy) }),
  right: (dx, dy) => ({ along: dx, across: Math.abs(dy) }),
  up: (dx, dy) => ({ along: -dy, across: Math.abs(dx) }),
  down: (dx, dy) => ({ along: dy, across: Math.abs(dx) }),
}

export const moveCursor = (dir: Dir) => {
  syncCursor()
  const sc = scope()
  if (!sc) return
  const list = items(sc)
  if (!focusEl) {
    focus(list[0] ?? null)
    return
  }
  wantGo = false
  const from = focusEl
  const [x, y] = center(from.getBoundingClientRect())

  // Prefer what lies inside a 45° cone; otherwise take the closest thing on that side.
  let best: HTMLElement | null = null
  let score = Infinity
  let loose: HTMLElement | null = null
  let looseScore = Infinity
  for (const el of list) {
    // A button inside the focused card (DELETE on a save) is only reached by going up.
    if (el === from || (dir !== 'up' && from.contains(el))) continue
    const [cx, cy] = center(el.getBoundingClientRect())
    const { along, across } = AXIS[dir](cx - x, cy - y)
    if (along < 4) continue
    if (across <= along && along + across * 2 < score) {
      score = along + across * 2
      best = el
    }
    if (across > along && across <= along * 3 && along + across * 3 < looseScore) {
      looseScore = along + across * 3
      loose = el
    }
  }

  const target = best ?? loose
  if (target) {
    focus(target)
    return
  }
  // Nothing that way: scroll a list if there is one.
  const vertical = dir === 'up' || dir === 'down'
  if (vertical) sc.querySelector<HTMLElement>('.arch-grid')?.scrollBy({ top: dir === 'up' ? -SCROLL_STEP : SCROLL_STEP })
}

/** A face button: the screen's own action first, then a plain click on the focused element. */
export const pressCursor = (btn: Exclude<PadBtn, 'b'>) => {
  syncCursor()
  const subject = focusEl ? subjects.get(focusEl) ?? null : null
  const handler = padHandler()
  // Screen actions apply only when no dialog is covering the screen.
  const done = handler && !overlayOpen() ? handler(btn, subject) : false
  if (done) {
    follow = done === 'follow'
    requestAnimationFrame(syncCursor)
    return
  }
  if (btn !== 'a' || !focusEl) return
  focusEl.click()
  requestAnimationFrame(syncCursor)
}
