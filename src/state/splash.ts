import { grain } from '@grainular/grains'

/** True until the studio splash has played or been skipped, once per launch. Input waits for it. */
export const splashShowing = grain(true)
