import { byId } from './by-id'
import { LEGENDS } from './legends'
import { DRIVERS } from './drivers'

/** Every driver: you, the season's rivals and the legends after it. */
export const DRIVER = byId([...DRIVERS, ...LEGENDS])
