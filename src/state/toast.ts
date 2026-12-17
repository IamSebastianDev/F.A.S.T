import { TOAST_MS } from '../ui/toast-ms'
import { toasts } from './toasts'

export const toast = (text: string) => {
  const id = Date.now() + Math.random()
  toasts.update((t) => [...t, { id, text }])
  setTimeout(() => toasts.update((t) => t.filter((x) => x.id !== id)), TOAST_MS)
}
