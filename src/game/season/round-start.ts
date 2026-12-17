import { PLAYER_ID } from '../player-id'
import { type Run } from './run'

/** A round starts from a two-car grid with the legend ahead. */
export const roundStart = (legend: string): Pick<Run, 'alive' | 'lastOrder'> => ({ alive: [legend], lastOrder: [legend, PLAYER_ID] })
