import { NAV } from './nav'

/** What the cursor can land on in a scope or group, in document order: targets that are visible and not switched off. */
export const items = (sc: Element): HTMLElement[] =>
  [...sc.querySelectorAll<HTMLElement>(NAV.TARGETS)].filter((el) => {
    if (el.closest('[data-nav-off], .drag-ghost')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })
