// What the player can do in the garage. Drag and drop, the tooltip buttons and the controller all go through these.
import { selected } from '../state/selected'

/** Run a move; on success the selection is put away. */
export const done = (ok: boolean) => {
  if (ok) selected.set(null)
  return ok
}
