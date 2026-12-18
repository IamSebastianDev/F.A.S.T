import { TOAST_MS } from '../ui/toast-ms'
import { type ToastItem } from './toast-item'
import { toasts } from './toasts'

/** Show a notice; it leaves by itself. */
export const toast = (item: Omit<ToastItem, 'id'>) => {
  const id = Date.now() + Math.random()
  toasts.update((t) => [...t, { ...item, id }])
  setTimeout(() => toasts.update((t) => t.filter((x) => x.id !== id)), TOAST_MS)
}
