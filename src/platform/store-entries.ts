/** Every stored entry by key, as last written: the game reads from here, never from the backend directly. */
export const storeEntries = new Map<string, string>()
