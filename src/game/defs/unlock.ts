import { type Weather } from './weather-type'

export type Unlock = { hint: string } & (
  | { kind: 'breakdown' }
  | { kind: 'copies'; count: number }
  | { kind: 'money'; amount: number }
  | { kind: 'win'; weather: Weather }
)
