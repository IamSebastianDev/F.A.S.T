import driversJson from '../../content/drivers.json'
import { PLAYER_ID } from '../constants'
import { byId } from './by-id'
import { LEGENDS } from './legends'
import { type PerfKey } from './stats'

export type DriverDef = {
  id: string
  name: string
  code: string
  color: string
  profile: Record<PerfKey, number>
  strength: number
}

const drivers = driversJson as unknown as DriverDef[]

export const PLAYER = drivers.find((d) => d.id === PLAYER_ID)!

export const RIVALS = drivers.filter((d) => d.id !== PLAYER_ID)

/** Every driver: you, the season's rivals and the legends after it. */
export const DRIVER = byId([...drivers, ...LEGENDS])
