import { PLAYER_ID } from '../game/player-id'
import { CAR_BODIES } from '../game/defs/car-bodies'
import { type CarLook } from '../game/defs/car-look'
import { DRIVER } from '../game/defs/driver'
import { run } from './run'

/** How a driver's car looks: the player's from the season, a rival's own colour on the first body. */
export const driverLook = (id: string): CarLook =>
  id === PLAYER_ID && run() ? run()!.car : { color: DRIVER[id].color, body: CAR_BODIES[0].id }
