import { sfx } from '../fx/sfx'
import { hoverEl } from '../state/hover-el'
import { hovered } from '../state/hovered'
import { subjectKey } from '../state/subject-key'
import { subjects } from './subjects'
import { cursor } from './cursor'
import { items } from './items'

/** Space kept between a focused item and the edge of its list when scrolling it into view. */
const SCROLL_MARGIN = 12

/** How far down the page an element's box starts, in layout pixels: unaffected by scrolling or the stage's zoom. */
const layoutTop = (el: HTMLElement) => {
  let top = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
  return top
}

/**
 * Scroll the list a focused item sits in (`data-nav-scroll`) just far enough to show it. Only that list: the
 * screens themselves hide their overflow and must never move. Measured in layout pixels, the same units as
 * scrollTop, since browsers disagree on what on-screen boxes mean inside a zoomed page.
 */
const revealInList = (el: HTMLElement) => {
  const list = el.closest<HTMLElement>('[data-nav-scroll]')
  if (!list) return
  const top = layoutTop(el) - layoutTop(list) - list.clientTop
  const bottom = top + el.offsetHeight
  if (top - SCROLL_MARGIN < list.scrollTop) list.scrollTop = top - SCROLL_MARGIN
  else if (bottom + SCROLL_MARGIN > list.scrollTop + list.clientHeight) list.scrollTop = bottom + SCROLL_MARGIN - list.clientHeight
}

/** Move the cursor to an element, or take it away. Notes the groups it is in, for home and memory. */
export const focus = (el: HTMLElement | null, quiet = false) => {
  if (el === cursor.focusEl) return
  cursor.focusEl?.classList.remove('pad-focus')
  cursor.focusEl = el
  if (!el) {
    hovered.set(null)
    return
  }
  el.classList.add('pad-focus')
  revealInList(el)
  cursor.lastRect = el.getBoundingClientRect()
  cursor.inHome = el.closest<HTMLElement>('[data-nav-home]')?.dataset.navGroup ?? null
  const remembered = el.closest<HTMLElement>('[data-nav-remember]')
  if (remembered?.dataset.navGroup) cursor.memory.set(remembered.dataset.navGroup, items(remembered).indexOf(el))
  const subject = subjects.get(el) ?? null
  cursor.lastKey = subjectKey(subject)
  hoverEl.set(el)
  hovered.set(subject)
  if (!quiet) sfx.hover()
}
