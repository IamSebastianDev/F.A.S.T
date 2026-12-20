import { type PartInstance } from '../car/part-instance'

export type Shop = { parts: (PartInstance | null)[]; crew: string | null; /** The modifier a part can be tuned with. */ tuning: string | null; cards: (string | null)[]; reroll: number }
