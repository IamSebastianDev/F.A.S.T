import { RULES } from '../rules'
import { perk } from './perk'

const interestCap = (crew: string[]) => RULES.interestCap + perk(crew, 'interestCap')

export const interest = (money: number, crew: string[]) => Math.min(interestCap(crew), Math.floor(Math.max(0, money) / RULES.interestPer))
