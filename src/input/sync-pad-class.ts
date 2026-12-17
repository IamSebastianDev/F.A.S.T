import { padConnected } from './pad-connected'
import { usingPad } from './using-pad'

/** Screens leave room at the bottom for the hint strip while it shows. */
export const syncPadClass = () => document.documentElement.classList.toggle('pad', usingPad() || padConnected())
