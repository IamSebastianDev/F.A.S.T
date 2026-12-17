import { settings } from '../settings'
import { stage } from './stage'

export const shake = (hard = false) => {
  const el = stage.el
  if (!el || !settings().shake || settings().reduceMotion) return
  el.classList.remove('shake', 'shake-hard')
  // Reading a layout property restarts the animation when the class comes back.
  void el.offsetWidth
  el.classList.add(hard ? 'shake-hard' : 'shake')
}
