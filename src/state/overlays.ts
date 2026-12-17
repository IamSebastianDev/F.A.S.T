import { grain } from '@grainular/grains'
import { coachWaiting } from '../coach/coach'

export const archiveOpen = grain(false)
export const settingsOpen = grain(false)
export const menuOpen = grain(false)

/** The race strategy view. `pile` is set on track: the cards not drawn yet. */
export const strategyView = grain<{ deck: string[]; pile?: string[]; edit?: boolean } | null>(null)

/** True while an overlay should swallow game keys. */
export const modalOpen = () => archiveOpen() || settingsOpen() || menuOpen() || !!strategyView() || coachWaiting()
