import { hash } from './hash'
import { type Rng } from './rng'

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
