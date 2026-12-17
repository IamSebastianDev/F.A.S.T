import { type PerfKey } from './perf-key'

export type DriverDef = {
  id: string
  name: string
  code: string
  color: string
  profile: Record<PerfKey, number>
  strength: number
}
