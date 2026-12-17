import { grain } from '@grainular/grains'
import { type Subject } from './subject'

export const selected = grain<Subject | null>(null)
