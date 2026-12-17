import { RESOLUTIONS } from './resolutions'

/** `native` fills the screen; otherwise a resolution from RESOLUTIONS. */
export type Resolution = 'native' | (typeof RESOLUTIONS)[number]
