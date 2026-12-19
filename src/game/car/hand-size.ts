import { RULES } from '../rules'
import { crewBonus } from './crew-bonus'

export const handSize = (crew: string[]) => RULES.handSize + crewBonus(crew, 'handSize')
