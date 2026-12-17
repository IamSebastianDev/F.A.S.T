/** Writes on their way to the backend, one after another so they land in order. */
export const pendingWrites: { chain: Promise<void> } = { chain: Promise.resolve() }
