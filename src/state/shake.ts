import { settings } from '../settings'

let stageEl: HTMLElement | null = null

export const setStage = (el: HTMLElement) => {
  stageEl = el
}

export const shake = (hard = false) => {
  if (!stageEl || !settings().shake || settings().reduceMotion) return
  stageEl.classList.remove('shake', 'shake-hard')
  // Reading a layout property restarts the animation when the class comes back.
  void stageEl.offsetWidth
  stageEl.classList.add(hard ? 'shake-hard' : 'shake')
}
