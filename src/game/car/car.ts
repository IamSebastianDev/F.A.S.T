import { type PartInstance } from './part-instance'

export type Car = { parts: PartInstance[]; crew: string[]; money: number; /** The driver's. */ perks: string[]; /** Not spent yet. */ racePoints: number }
