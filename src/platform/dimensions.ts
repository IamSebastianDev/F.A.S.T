import { type Resolution } from './resolution'

export const dimensions = (res: Exclude<Resolution, 'native'>) => res.split('x').map(Number) as [number, number]
