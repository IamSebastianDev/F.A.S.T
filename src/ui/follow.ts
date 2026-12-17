import { tag } from './tag'
import { untag } from './untag'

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
