import { grain } from '@grainular/grains'
import { type Subject } from './subject'

export const hovered = grain<Subject | null>(null)
