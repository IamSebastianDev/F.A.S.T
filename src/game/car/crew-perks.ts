import { RULES } from '../constants'
import { CREW } from '../defs/crew'

const sum = (xs: (number | undefined)[]) => xs.reduce<number>((a, b) => a + (b ?? 0), 0)

/** Total of a numeric crew perk across the hired crew. */
export const perk = (crew: string[], k: 'partSlots' | 'handSize' | 'repair' | 'income' | 'interestCap') => sum(crew.map((id) => CREW[id][k]))

export const partSlots = (crew: string[]) => RULES.partSlots + perk(crew, 'partSlots')

export const handSize = (crew: string[]) => RULES.handSize + perk(crew, 'handSize')

export const interestCap = (crew: string[]) => RULES.interestCap + perk(crew, 'interestCap')

export const interest = (money: number, crew: string[]) => Math.min(interestCap(crew), Math.floor(Math.max(0, money) / RULES.interestPer))

/** Does anyone on the crew reveal hidden traits? */
export const reveals = (crew: string[]) => crew.some((id) => CREW[id].reveal)
