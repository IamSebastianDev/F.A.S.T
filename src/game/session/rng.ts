export type Rng = () => number

export const pick = <T,>(xs: T[], rng: Rng): T => xs[Math.floor(rng() * xs.length)]

/** A fresh season seed. */
export const newSeed = () => Math.floor(Math.random() * 2 ** 32)

/** FNV-1a over the parts, so a seed plus a label (weekend, session, purpose) gives an independent number. */
const hash = (parts: (string | number)[]) => {
  let h = 0x811c9dc5
  for (const ch of parts.join('|')) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** Mulberry32: small, fast and good enough for shuffles and dice. */
const mulberry32 = (start: number): Rng => {
  let a = start >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A repeatable random stream for one purpose, e.g. `seeded(seed, 'deck', weekend, session)`. */
export const seeded = (...parts: (string | number)[]): Rng => mulberry32(hash(parts))
