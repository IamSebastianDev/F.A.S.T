import { PLAYER_ID } from '../player-id'
import { DRIVERS } from './drivers'

export const RIVALS = DRIVERS.filter((d) => d.id !== PLAYER_ID)
