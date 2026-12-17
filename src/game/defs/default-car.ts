import { CAR_BODIES } from './car-bodies'
import { CAR_COLORS } from './car-colors'
import { type CarLook } from './car-look'

/** A first season's car: the first paint and the first body. */
export const DEFAULT_CAR: CarLook = { color: CAR_COLORS[0].color, body: CAR_BODIES[0].id }
