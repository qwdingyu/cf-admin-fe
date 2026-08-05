/**
 * 供叠加弹层（确认框 → 弹窗交接）共用的 body 滚动锁定。
 * - 引用计数，保证嵌套层级不会让页面闪烁解锁
 * - 用 padding-right 补偿滚动条宽度，避免布局跳动
 *
 * 仅修改 document.body 的内联样式；无 document 环境（SSR/测试）下为空操作。
 */

let lockCount = 0
let previousOverflow = ''
let previousPaddingRight = ''

function scrollbarWidthPx(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0
  return Math.max(0, window.innerWidth - document.documentElement.clientWidth)
}

/** 当前模块是否持有 body 滚动锁（测试 / 调试用）。 */
export function isBodyScrollLocked(): boolean {
  return lockCount > 0
}

/** 仅供测试使用的重置 — 请勿在生产路径中调用。 */
export function __resetBodyScrollLockForTests(): void {
  lockCount = 0
  previousOverflow = ''
  previousPaddingRight = ''
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
  }
}

export function lockBodyScroll(): void {
  if (typeof document === 'undefined') return
  lockCount += 1
  if (lockCount !== 1) return

  previousOverflow = document.body.style.overflow
  previousPaddingRight = document.body.style.paddingRight

  const gap = scrollbarWidthPx()
  document.body.style.overflow = 'hidden'
  if (gap > 0) {
    const currentPad = Number.parseFloat(previousPaddingRight || '0') || 0
    document.body.style.paddingRight = `${currentPad + gap}px`
  }
}

export function unlockBodyScroll(): void {
  if (typeof document === 'undefined') return
  if (lockCount <= 0) {
    lockCount = 0
    return
  }
  lockCount -= 1
  if (lockCount !== 0) return

  document.body.style.overflow = previousOverflow
  document.body.style.paddingRight = previousPaddingRight
  previousOverflow = ''
  previousPaddingRight = ''
}
