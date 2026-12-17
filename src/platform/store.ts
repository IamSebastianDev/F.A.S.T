import { backend } from './backend'
import { pendingWrites } from './pending-writes'
import { storeEntries } from './store-entries'

/** Queue a backend call behind the ones before it. A failed write is reported, and the next one still runs. */
const queue = (write: () => Promise<void>) => {
  pendingWrites.chain = pendingWrites.chain.then(write).catch((e: unknown) => console.error('Saving failed:', e))
}

/**
 * Saved data: settings, careers and achievements. Reads and writes are immediate; writes reach the save files
 * (or local storage) in the background. Filled by loadStore before the game starts.
 */
export const store = {
  get: (key: string): string | null => storeEntries.get(key) ?? null,
  set: (key: string, value: string) => {
    storeEntries.set(key, value)
    queue(() => backend.write(key, value))
  },
  remove: (key: string) => {
    storeEntries.delete(key)
    queue(() => backend.remove(key))
  },
}
