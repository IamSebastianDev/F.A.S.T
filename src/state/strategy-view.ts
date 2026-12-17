import { grain } from '@grainular/grains'

/** The race strategy view. `pile` is set on track: the cards not drawn yet. */
export const strategyView = grain<{ deck: string[]; pile?: string[]; edit?: boolean } | null>(null)
