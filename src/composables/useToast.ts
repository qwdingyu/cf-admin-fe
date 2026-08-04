import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export type ToastItem = { id: number; message: string; type: ToastType }

const toasts = ref<ToastItem[]>([])
let count = 0

/** Max stacked toasts; older entries drop when exceeded (lottery hardening). */
export const MAX_TOASTS = 5

function showToast(message: string, type: ToastType = 'info', duration = 3000) {
  const id = ++count
  if (toasts.value.length >= MAX_TOASTS) {
    toasts.value.shift()
  }
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }, duration)
}

export function useToast() {
  return {
    toasts,
    showToast,
  }
}
