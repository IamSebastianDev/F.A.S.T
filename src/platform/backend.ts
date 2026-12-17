import { browserBackend } from './browser-backend'
import { DESKTOP } from './desktop'
import { desktopBackend } from './desktop-backend'

/** Save files on the desktop, local storage in a browser. */
export const backend = DESKTOP ? desktopBackend : browserBackend
