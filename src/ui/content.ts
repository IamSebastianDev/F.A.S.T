import { type Fragment, type Subscribable } from '@grainular/nord'

/** Anything a template can render between two tags. */
export type Content = Fragment | Fragment[] | string | Subscribable<string | number>
