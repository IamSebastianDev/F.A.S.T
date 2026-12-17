import { NAV } from './nav'
import { type Dir } from './dir'
import { center } from './center'
import { cursor } from './cursor'
import { focus } from './focus'
import { items } from './items'
import { scope } from './scope'
import { syncCursor } from './sync-cursor'

/** How far from a point to a span: zero inside it. */
const gap = (v: number, from: number, to: number) => Math.max(from - v, 0, v - to)

/**
 * How far a target lies along the direction (centre to centre), and how far off to the side: measured to the
 * target's whole box, so a wide control straight above or below counts as straight above or below.
 */
const AXIS: Record<Dir, (x: number, y: number, r: DOMRect) => { along: number; across: number }> = {
  left: (x, y, r) => ({ along: x - (r.left + r.right) / 2, across: gap(y, r.top, r.bottom) }),
  right: (x, y, r) => ({ along: (r.left + r.right) / 2 - x, across: gap(y, r.top, r.bottom) }),
  up: (x, y, r) => ({ along: y - (r.top + r.bottom) / 2, across: gap(x, r.left, r.right) }),
  down: (x, y, r) => ({ along: (r.top + r.bottom) / 2 - y, across: gap(x, r.left, r.right) }),
}

export const moveCursor = (dir: Dir) => {
  syncCursor()
  const sc = scope()
  if (!sc) return
  const list = items(sc)
  const from = cursor.focusEl
  cursor.home = null
  // Nothing focused (waiting for a home group, say): move from where the cursor last was, or start at the top.
  const origin = from?.getBoundingClientRect() ?? cursor.lastRect
  if (!origin) {
    focus(list[0] ?? null)
    return
  }
  const [x, y] = center(origin)

  // Prefer what lies inside a 45° cone; otherwise take the closest thing on that side.
  const pick = (candidates: HTMLElement[]) => {
    let best: HTMLElement | null = null
    let score = Infinity
    let loose: HTMLElement | null = null
    let looseScore = Infinity
    for (const el of candidates) {
      // A button inside the focused card (DELETE on a save) is only reached by going up.
      if (el === from || (from && dir !== 'up' && from.contains(el))) continue
      const { along, across } = AXIS[dir](x, y, el.getBoundingClientRect())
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
    return best ?? loose
  }

  // In a scrolling list the cursor stays in it while it has items that way, even scrolled out of view (they
  // scroll in on focus); things outside the list, though closer on screen, come after its end.
  const inList = from?.closest<HTMLElement>('[data-nav-scroll]')
  const target = (inList && pick(list.filter((el) => inList.contains(el)))) || pick(list)
  if (target) {
    focus(target)
    return
  }
  // Nothing that way: scroll a list if there is one.
  const vertical = dir === 'up' || dir === 'down'
  if (vertical) sc.querySelector<HTMLElement>('[data-nav-scroll]')?.scrollBy({ top: dir === 'up' ? -NAV.SCROLL_STEP : NAV.SCROLL_STEP })
}
