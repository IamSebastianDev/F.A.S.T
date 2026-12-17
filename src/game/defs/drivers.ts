import driversJson from '../../content/drivers.json'
import { type DriverDef } from './driver-def'

/** You and the season's rivals, as drivers.json lists them. */
export const DRIVERS = driversJson as unknown as DriverDef[]
