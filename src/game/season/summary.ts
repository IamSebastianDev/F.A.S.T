import { type Deeds } from '../session/deeds'
import { type SessionKind } from '../session/session-kind'

export type Summary = {
  kind: SessionKind
  order: string[]
  /** The starting grid, to show places gained. */
  grid?: string[]
  /** Each driver's summed pace, to show the gaps. */
  totals?: Record<string, number>
  pos: number
  lines: { label: string; amount: number }[]
  total: number
  /** What earned race points. */
  deeds: Deeds
  points: number
  eliminated: string | null
  quit: string[]
  unlocked: string[]
  outcome: 'continue' | 'over' | 'champion' | 'legend'
}
