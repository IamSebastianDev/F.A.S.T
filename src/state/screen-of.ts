import { type ScreenName } from './screen-name'

/** The screen a key stands for. */
export const screenOf = (key: string) => key.split(':')[0] as ScreenName
