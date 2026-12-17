import { grain } from '@grainular/grains'
import { type Run } from '../game/season/run'

/** The current season; null on the title screen and at team HQ. */
export const run = grain<Run | null>(null)
