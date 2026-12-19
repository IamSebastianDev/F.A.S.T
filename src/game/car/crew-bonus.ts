import { CREW } from '../defs/crew'

const sum = (xs: (number | undefined)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0)

/** Total of a numeric bonus across the hired crew. */
export const crewBonus = (crew: string[], k: 'partSlots' | 'handSize' | 'repair' | 'income' | 'interestCap') => sum(crew.map((id) => CREW[id][k]))
