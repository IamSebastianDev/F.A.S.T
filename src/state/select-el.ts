import { grain } from '@grainular/grains'

/** The element that was tapped to select. */
export const selectEl = grain<HTMLElement | null>(null)
