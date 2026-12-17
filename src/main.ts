// The entry point: saved data is loaded first (files on the desktop are read asynchronously), then the game
// starts. Settings and saves are read as their modules load, so nothing of the game is imported before this.
import { loadStore } from './platform/load-store'

void loadStore().then(() => import('./start'))
