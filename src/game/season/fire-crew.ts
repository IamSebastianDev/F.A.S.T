import { type Run } from './run'

/** Let a crew member go. Bays they brought that still hold parts become overflow bays. What they have counted goes with them. */
export const fireCrew = (run: Run, id: string): Run => {
  const { [id]: _, ...stacks } = run.stacks
  return { ...run, stacks, crew: run.crew.filter((c) => c !== id) }
}
