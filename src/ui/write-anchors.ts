import { anchorNames } from './anchor-names'

/** Put an element's anchor names on it. */
export const writeAnchors = (el: HTMLElement) => {
  const set = anchorNames.get(el)
  el.style.setProperty('anchor-name', set?.size ? [...set].join(', ') : '')
}
