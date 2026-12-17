import { type StoreBackend } from './store-backend'

/** Only the game's own keys are read. */
const OURS = 'fast.'

/** In a browser: local storage. Private modes may refuse to store; the game then runs without saving. */
export const browserBackend: StoreBackend = {
  load: async () => {
    try {
      return Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith(OURS)).map((k) => [k, localStorage.getItem(k)!]))
    } catch {
      return {}
    }
  },
  write: async (key, value) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      /* private mode or full */
    }
  },
  remove: async (key) => {
    try {
      localStorage.removeItem(key)
    } catch {
      /* nothing to remove */
    }
  },
}
