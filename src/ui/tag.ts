import { anchorNames } from './anchor-names'
import { writeAnchors } from './write-anchors'

/** Give an element an anchor name, next to any it already has. */
export const tag = (el: HTMLElement, name: string) => {
  const set = anchorNames.get(el) ?? new Set()
  set.add(name)
  anchorNames.set(el, set)
  writeAnchors(el)
}
