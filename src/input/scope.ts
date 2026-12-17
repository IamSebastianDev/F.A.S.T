import { topDialog } from '../ui/top-dialog'
import { cursor } from './cursor'

/** The modal dialog in front, or the screen when none is open. */
export const scope = (): Element | null => (cursor.root ? topDialog() ?? cursor.root.querySelector('.screen') : null)
