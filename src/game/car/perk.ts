import { CREW } from '../defs/crew'

const sum = (xs: (number | undefined)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0)

/** Total of a numeric crew perk across the hired crew. */
export const perk = (crew: string[], k: 'partSlots' | 'handSize' | 'repair' | 'income' | 'interestCap') => sum(crew.map((id) => CREW[id][k]))
