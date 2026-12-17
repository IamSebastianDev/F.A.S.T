import { type Payload } from './payload'

type Zone = { accepts: (p: Payload) => boolean; drop: (p: Payload) => void }

export const zones = new Map<Element, Zone>()
