import { type Run } from './run'

/** Let a crew member go. Bays they brought that still hold parts become overflow bays. */
export const fireCrew = (run: Run, id: string): Run => ({ ...run, crew: run.crew.filter((c) => c !== id) })
