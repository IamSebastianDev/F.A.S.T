import { blankProfile } from './blank-profile'
import { saveKey } from './save-key'
import { writeSave } from './write-save'

const LEGACY = 'fast.knowledge.v1'

/** Knowledge from before save slots existed moves into slot 1. */
export const migrateLegacy = () => {
  try {
    const raw = localStorage.getItem(LEGACY)
    if (!raw) return
    if (!localStorage.getItem(saveKey(0))) writeSave(0, { v: 1, profile: { ...blankProfile(), ...JSON.parse(raw) }, run: null, updated: Date.now() })
    localStorage.removeItem(LEGACY)
  } catch { /* nothing to migrate */ }
}
