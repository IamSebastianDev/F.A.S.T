import { RULES } from '../rules'
import { perk } from './perk'

export const partSlots = (crew: string[]) => RULES.partSlots + perk(crew, 'partSlots')
