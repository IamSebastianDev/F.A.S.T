import { type StatKey } from '../defs/stat-key'

export type StepTarget =
  | { kind: 'stat'; stat: StatKey }
  | { kind: 'part'; uid: string }
  | { kind: 'crew'; id: string }
  | { kind: 'perk'; id: string }
  | { kind: 'card' }
  | { kind: 'condition' }
