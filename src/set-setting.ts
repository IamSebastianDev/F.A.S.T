import { applyDisplay } from './platform/apply-display'
import { applySettings } from './apply-settings'
import { SETTINGS_KEY } from './settings-key'
import { type Settings } from './settings-type'
import { settings } from './settings'

export function setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
  const next = { ...settings(), [k]: v }
  settings.set(next)
  applySettings(next)
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)) } catch { /* private mode */ }
  if (k === 'display') void applyDisplay(next.display)
}
