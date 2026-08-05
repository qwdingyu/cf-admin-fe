/**
 * 全局 toast 队列（模块单例）。应用根节点挂一次 `<ToastContainer />` 即可。
 */
import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export type ToastItem = { id: number; message: string; type: ToastType }

const toasts = ref<ToastItem[]>([])
let count = 0

/** 最多叠加显示的 toast 数；超过后丢弃较早的条目（抽奖加固）。 */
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
