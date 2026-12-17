import { grain } from '@grainular/grains'
import { type Hint } from './hint'

export const hints = grain<Hint[]>([])
