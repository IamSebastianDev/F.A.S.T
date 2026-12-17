import { topDialog } from '../ui/top-dialog'
import { cursor } from './cursor'

/** An open dropdown list, then the modal dialog in front, or the screen when none is open. */
export const scope = (): Element | null =>
  cursor.root ? (document.querySelector('.dd-list:popover-open') ?? topDialog() ?? cursor.root.querySelector('.screen')) : null
