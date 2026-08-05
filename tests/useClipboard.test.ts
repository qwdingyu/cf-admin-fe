import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { copyWithToast, writeClipboardText, useToast } from '@usethink/cf-admin-fe'

describe('writeClipboardText', () => {
  it('优先使用 navigator.clipboard.writeText', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    await writeClipboardText('CODE-1')
    expect(writeText).toHaveBeenCalledWith('CODE-1')
  })
})

describe('copyWithToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const { toasts } = useToast()
    toasts.value = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('成功时 toast success 并返回 true', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const { toasts } = useToast()

    const ok = await copyWithToast('secret', {
      successMessage: '已复制',
      errorMessage: '复制失败',
    })

    expect(ok).toBe(true)
    expect(writeText).toHaveBeenCalledWith('secret')
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]).toMatchObject({ message: '已复制', type: 'success' })
  })

  it('失败时 toast error 并返回 false（不抛错）', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const { toasts } = useToast()

    const ok = await copyWithToast('x', {
      successMessage: '已复制',
      errorMessage: '复制失败，请手动选择',
    })

    expect(ok).toBe(false)
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]).toMatchObject({
      message: '复制失败，请手动选择',
      type: 'error',
    })
  })

  it('可注入 showToast，便于单测或非默认 toast 栈', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const showToast = vi.fn()

    await copyWithToast('id-1', {
      successMessage: 'ok',
      errorMessage: 'fail',
      showToast,
    })

    expect(showToast).toHaveBeenCalledWith('ok', 'success')
  })
})
