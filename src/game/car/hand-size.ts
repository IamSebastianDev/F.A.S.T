import { RULES } from '../rules'
import { perk } from './perk'

export const handSize = (crew: string[]) => RULES.handSize + perk(crew, 'handSize')
