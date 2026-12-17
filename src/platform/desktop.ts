import { isTauri } from '@tauri-apps/api/core'

/** Running inside the desktop app. */
export const DESKTOP = isTauri()
