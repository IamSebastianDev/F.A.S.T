import { NAV } from './nav'
import { type Dir } from './dir'
import { center } from './center'
import { cursor } from './cursor'
import { focus } from './focus'
import { items } from './items'
import { scope } from './scope'
import { syncCursor } from './sync-cursor'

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
