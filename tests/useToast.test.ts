import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MAX_TOASTS, useToast } from '@usethink/cf-admin-fe'

describe('useToast (kit export)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // clear module-level toast queue between tests
    const { toasts } = useToast()
    toasts.value = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('pushes toast items and auto-removes after duration', () => {
    const { toasts, showToast } = useToast()
    showToast('hello', 'success', 1000)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].message).toBe('hello')
    expect(toasts.value[0].type).toBe('success')

    vi.advanceTimersByTime(1000)
    expect(toasts.value).toHaveLength(0)
  })

  it('caps stacked toasts at MAX_TOASTS', () => {
    const { toasts, showToast } = useToast()
    for (let i = 0; i < MAX_TOASTS + 2; i++) {
      showToast(`m${i}`, 'info', 60_000)
    }
    expect(toasts.value).toHaveLength(MAX_TOASTS)
    expect(toasts.value[0].message).toBe('m2')
    expect(toasts.value[MAX_TOASTS - 1].message).toBe(`m${MAX_TOASTS + 1}`)
  })
})
