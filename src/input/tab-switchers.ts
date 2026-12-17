import { grain } from '@grainular/grains'

/** Rows of tabs on screen, each with a way to step through them. LB and RB step the one in front. */
export const tabSwitchers = grain<{ el: HTMLElement; step: (by: number) => void }[]>([])
