// Career knowledge: discovered part traits and unlocked technology. Lives inside a save slot.
export type Profile = { traits: string[]; unlocked: string[]; seen: string[]; /** Crew chief lines already heard. */ heard: string[]; best: number; seasons: number; titles: number; /** Most legends beaten in one run. */ legends: number }
