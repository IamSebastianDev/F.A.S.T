import { grain } from '@grainular/grains'
import { type ToastItem } from './toast-item'

export const toasts = grain<ToastItem[]>([])
