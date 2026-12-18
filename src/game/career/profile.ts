// Career knowledge: discovered part traits and unlocked technology. Lives inside a save slot.
import { type CarLook } from '../defs/car-look'
import { type Stats } from '../stats/stats'

export type Profile = { traits: string[]; unlocked: string[]; seen: string[]; /** Crew chief lines already heard. */ heard: string[]; best: number; seasons: number; titles: number; /** Most legends beaten in one run. */ legends: number; /** The car of the last season, offered again for the next. */ car: CarLook; /** Counts of every season that has ended; the one in progress keeps its own. */ stats: Stats; /** Started with everything unlocked, so finding things earns no achievements. */ open: boolean }
