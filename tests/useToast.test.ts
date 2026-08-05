import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MAX_TOASTS, useToast } from '@usethink/cf-admin-fe'

describe('useToast（kit 导出）', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // 清除测试之间的模块级 toast 队列
    const { toasts } = useToast()
    toasts.value = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('添加 toast 并在超时后自动移除', () => {
    const { toasts, showToast } = useToast()
    showToast('hello', 'success', 1000)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].message).toBe('hello')
    expect(toasts.value[0].type).toBe('success')

    vi.advanceTimersByTime(1000)
    expect(toasts.value).toHaveLength(0)
  })

  it('堆叠 toast 数量上限为 MAX_TOASTS', () => {
    const { toasts, showToast } = useToast()
    for (let i = 0; i < MAX_TOASTS + 2; i++) {
      showToast(`m${i}`, 'info', 60_000)
    }
    expect(toasts.value).toHaveLength(MAX_TOASTS)
    expect(toasts.value[0].message).toBe('m2')
    expect(toasts.value[MAX_TOASTS - 1].message).toBe(`m${MAX_TOASTS + 1}`)
  })
})
