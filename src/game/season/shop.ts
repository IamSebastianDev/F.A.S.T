import { type PartInstance } from '../car/part-instance'

export type Shop = { parts: (PartInstance | null)[]; crew: string | null; cards: (string | null)[]; reroll: number }
