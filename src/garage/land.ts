import { landed } from './landed'

/** How long a part counts as "just dropped", for its landing animation. */
const LANDING_MS = 400

/** A part was fitted or moved: it plays its landing animation for a moment. */
export const land = (uid: string) => {
  landed.uid = uid
  setTimeout(() => {
    if (landed.uid === uid) landed.uid = ''
  }, LANDING_MS)
}
