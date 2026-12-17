import { invoke } from '@tauri-apps/api/core'
import { type StoreBackend } from './store-backend'

/** In the desktop app: one JSON file per key in the app's data folder, written by the shell (src-tauri). */
export const desktopBackend: StoreBackend = {
  load: () => invoke<Record<string, string>>('load_store'),
  write: (key, value) => invoke('save_entry', { key, value }),
  remove: (key) => invoke('remove_entry', { key }),
}
