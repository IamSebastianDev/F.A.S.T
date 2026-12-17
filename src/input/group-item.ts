import { items } from './items'
import { NAV } from './nav'

/** The first item in the group of that name inside a scope: the group itself when it is an item, or the first inside it. */
export const groupItem = (sc: Element, name: string): HTMLElement | null => {
  const group = sc.querySelector<HTMLElement>(`[data-nav-group="${name}"]`)
  if (!group) return null
  if (group.matches(NAV.TARGETS) && !group.closest('[data-nav-off]')) return group
  return items(group)[0] ?? null
}
