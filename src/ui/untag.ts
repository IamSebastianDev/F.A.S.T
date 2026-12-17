import { anchorNames } from './anchor-names'
import { writeAnchors } from './write-anchors'

export const untag = (el: HTMLElement, name: string) => {
  anchorNames.get(el)?.delete(name)
  writeAnchors(el)
}
