import { type Rng } from './rng'

export const shuffle = <T>(xs: T[], rng: Rng = Math.random): T[] => {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
