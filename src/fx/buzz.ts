import { haptics } from './haptics'

export function buzz(pattern: number | number[]) {
  if (haptics.on) haptics.rumble(typeof pattern === 'number' ? pattern : pattern.reduce((a, b) => a + b, 0))
  // Browsers block vibration until the user has interacted with the page.
  if (!haptics.on || !navigator.userActivation?.hasBeenActive) return
  try { navigator.vibrate?.(pattern) } catch { /* unsupported */ }
}
