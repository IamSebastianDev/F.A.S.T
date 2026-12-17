import { NAV } from './nav'

/** What the cursor can land on in a scope, in document order. */
export const items = (sc: Element): HTMLElement[] =>
  [...sc.querySelectorAll<HTMLElement>(NAV.TARGETS)].filter((el) => {
    if (NAV.SKIPPED.some((cls) => el.classList.contains(cls))) return false
    // A card in the hand is reached through its slot, not its face.
    if (el.classList.contains('tile') && el.closest('.hand-slot')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  })
