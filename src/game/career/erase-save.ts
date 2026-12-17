import { store } from '../../platform/store'
import { saveKey } from './save-key'

export const eraseSave = (i: number) => {
  store.remove(saveKey(i))
}
