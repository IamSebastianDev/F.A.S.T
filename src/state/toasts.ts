import { grain } from '@grainular/grains'

export const toasts = grain<{ id: number; text: string }[]>([])
