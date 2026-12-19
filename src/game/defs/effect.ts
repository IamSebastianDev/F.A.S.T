import { type StatKey } from './stat-key'

export type Effect =
  | { kind: 'stat'; stat: StatKey; amount: number }
  /** Base, whatever the section tests. */
  | { kind: 'base'; amount: number }
  | { kind: 'mult'; amount: number }
  | { kind: 'xmult'; amount: number }
  | { kind: 'money'; amount: number }
  | { kind: 'wear'; amount: number }
  | { kind: 'weatherproof' }
  /** Multiplies the +Boost of the part in the next bay. */
  | { kind: 'amp'; amount: number }
