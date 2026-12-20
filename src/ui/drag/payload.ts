/** Everything that can be picked up. */
export type Payload =
  | { kind: 'shop-part'; i: number }
  | { kind: 'part'; uid: string }
  | { kind: 'shop-crew' }
  | { kind: 'tuning' }
  | { kind: 'crew'; id: string }
  | { kind: 'shop-card'; i: number }
  | { kind: 'card'; i: number }
  | { kind: 'hand'; i: number }
