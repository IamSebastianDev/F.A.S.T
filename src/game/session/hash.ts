/** FNV-1a over the parts, so a seed plus a label (weekend, session, purpose) gives an independent number. */
export const hash = (parts: (string | number)[]) => {
  let h = 0x811c9dc5
  for (const ch of parts.join('|')) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}
