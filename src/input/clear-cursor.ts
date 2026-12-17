import { cursor } from './cursor'
import { focus } from './focus'

/** Put the cursor away, as when the mouse takes over. */
export const clearCursor = () => {
  focus(null)
  cursor.lastScope = null
}
