import { type Rng } from './rng'

export const pick = <T,>(xs: T[], rng: Rng): T => xs[Math.floor(rng() * xs.length)]
