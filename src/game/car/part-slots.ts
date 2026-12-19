import { RULES } from '../rules'
import { crewBonus } from './crew-bonus'

export const partSlots = (crew: string[]) => RULES.partSlots + crewBonus(crew, 'partSlots')
