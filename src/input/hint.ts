import { type Control } from './control'

/** What some controls do on a screen. The hint strip shows them as the buttons or keys of the device in use. */
export type Hint = { controls: Control[]; text: string }
