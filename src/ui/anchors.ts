// CSS anchor positioning for things on the stage. An element can carry several anchor names at once
// (a dialog and a ring may point at the same panel), so names are added and removed, never overwritten.

const names = new WeakMap<HTMLElement, Set<string>>()

const write = (el: HTMLElement) => {
  const set = names.get(el)
  el.style.setProperty('anchor-name', set?.size ? [...set].join(', ') : '')
}

/** Give an element an anchor name, next to any it already has. */
export const tag = (el: HTMLElement, name: string) => {
  const set = names.get(el) ?? new Set()
  set.add(name)
  names.set(el, set)
  write(el)
}

export const untag = (el: HTMLElement, name: string) => {
  names.get(el)?.delete(name)
  write(el)
}

let count = 0
/** A fresh anchor name. */
export const anchorName = (prefix = 'anchor') => `--${prefix}-${count++}`

/**
 * Keeps `name` on the first element in `root` that matches `selector`. Screens re-render, so the match is
 * looked up again every frame and the name moves with it. `onFound` says whether there is one right now.
 * Returns the stop function.
 */
export const follow = (root: ParentNode, selector: string, name: string, onFound: (found: boolean) => void = () => {}) => {
  let current: HTMLElement | null = null
  let frame = 0
  const check = () => {
    frame = requestAnimationFrame(check)
    const next = root.querySelector<HTMLElement>(selector)
    if (next === current) return
    if (current) untag(current, name)
    current = next
    if (current) tag(current, name)
    onFound(!!current)
  }
  check()
  return () => {
    cancelAnimationFrame(frame)
    if (current) untag(current, name)
  }
}
