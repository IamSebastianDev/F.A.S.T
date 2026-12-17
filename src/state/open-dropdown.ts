import { grain } from '@grainular/grains'

/** Closes the dropdown list that is open, if any. Back and Esc close it before anything else. */
export const openDropdown = grain<(() => void) | null>(null)
