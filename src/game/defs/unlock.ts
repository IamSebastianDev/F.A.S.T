import { type Weather } from './weather-type'

export type Unlock = { hint: string } & (
  | { kind: 'breakdown' }
  /** Own this many parts of one category at once. */
  | { kind: 'category'; count: number }
  | { kind: 'money'; amount: number }
  | { kind: 'win'; weather: Weather }
)
