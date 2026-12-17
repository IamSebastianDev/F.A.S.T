import { sfx } from '../fx/sfx'
import { hoverEl } from '../state/hover-el'
import { hovered } from '../state/hovered'
import { subjectKey } from '../state/subject-key'
import { subjects } from './subjects'
import { cursor } from './cursor'
import { items } from './items'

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
