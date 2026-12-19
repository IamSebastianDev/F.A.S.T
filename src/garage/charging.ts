import { grain } from '@grainular/grains'

/** uid of the part an upgrade is being forced into, until it is known whether it holds; empty when none. */
export const charging = grain('')
