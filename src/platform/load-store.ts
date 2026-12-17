import { backend } from './backend'
import { storeEntries } from './store-entries'

/** Read every saved entry before the game starts. Nothing saved, or nothing readable, starts it fresh. */
export const loadStore = async () => {
  try {
    for (const [key, value] of Object.entries(await backend.load())) storeEntries.set(key, value)
  } catch (e) {
    console.error('Loading saves failed:', e)
  }
}
