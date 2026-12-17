import { store } from '../../platform/store'
import { saveKey } from './save-key'
import { type Save } from './save'

export const writeSave = (i: number, s: Save) => {
  store.set(saveKey(i), JSON.stringify(s))
}
