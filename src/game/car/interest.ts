import { RULES } from '../rules'
import { crewBonus } from './crew-bonus'

const interestCap = (crew: string[]) => RULES.interestCap + crewBonus(crew, 'interestCap')

export const interest = (money: number, crew: string[]) => Math.min(interestCap(crew), Math.floor(Math.max(0, money) / RULES.interestPer))
