// Design tokens for code that cannot use CSS, such as a canvas: read from theme.css, the single source.

const cache = new Map<string, string>()

/** The value of a custom property on the page root, e.g. `token('--ink')`. Read once, then kept. */
export const token = (name: string): string => {
  let value = cache.get(name)
  if (value == null) {
    value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
    cache.set(name, value)
  }
  return value
}
