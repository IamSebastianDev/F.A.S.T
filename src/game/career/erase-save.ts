import { saveKey } from './save-key'

export const eraseSave = (i: number) => {
  try { localStorage.removeItem(saveKey(i)) } catch { /* nothing to erase */ }
}
