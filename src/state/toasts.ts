import { grain } from '@grainular/grains'
import { TOAST_MS } from '../ui/constants'

export const toasts = grain<{ id: number; text: string }[]>([])

export const toast = (text: string) => {
  const id = Date.now() + Math.random()
  toasts.update((t) => [...t, { id, text }])
  setTimeout(() => toasts.update((t) => t.filter((x) => x.id !== id)), TOAST_MS)
}
