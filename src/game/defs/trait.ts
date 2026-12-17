import { type Effect } from './effect'
import { type Per } from './per'
import { type When } from './when'

export type Trait = {
  effect: Effect
  when?: When
  per?: Per
  cap?: number
}
