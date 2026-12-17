import { sfx } from '../fx/sfx'
import { hoverEl } from '../state/hover-el'
import { hovered } from '../state/hovered'
import { subjectKey } from '../state/subject-key'
import { subjects } from './subjects'
import { cursor } from './cursor'

/** Move the cursor to an element, or take it away. */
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
  const subject = subjects.get(el) ?? null
  cursor.lastKey = subjectKey(subject)
  hoverEl.set(el)
  hovered.set(subject)
  if (!quiet) sfx.hover()
}
