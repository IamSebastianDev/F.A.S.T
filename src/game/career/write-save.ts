import { saveKey } from './save-key'
import { type Save } from './save'

export const writeSave = (i: number, s: Save) => {
  try { localStorage.setItem(saveKey(i), JSON.stringify(s)) } catch { /* private mode / full */ }
}
