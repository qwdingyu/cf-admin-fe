import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  __resetBodyScrollLockForTests,
  isBodyScrollLocked,
  lockBodyScroll,
  unlockBodyScroll,
} from '../src/utils/body-scroll-lock'

function installDocumentStub(options?: { scrollbarGap?: number }) {
  const gap = options?.scrollbarGap ?? 0
  const bodyStyle: Record<string, string> = {
    overflow: '',
    paddingRight: '',
  }
  vi.stubGlobal('document', {
    body: { style: bodyStyle },
    documentElement: { clientWidth: 1000 },
  })
  vi.stubGlobal('window', { innerWidth: 1000 + gap })
  return bodyStyle
}

describe('body 滚动锁定', () => {
  beforeEach(() => {
    __resetBodyScrollLockForTests()
  })

  afterEach(() => {
    __resetBodyScrollLockForTests()
    vi.unstubAllGlobals()
  })

  it('首次获取时锁定，最后一次释放时恢复', () => {
    const style = installDocumentStub()
    lockBodyScroll()
    expect(isBodyScrollLocked()).toBe(true)
    expect(style.overflow).toBe('hidden')
    unlockBodyScroll()
    expect(isBodyScrollLocked()).toBe(false)
    expect(style.overflow).toBe('')
  })

  it('嵌套获取/释放期间保持锁定', () => {
    const style = installDocumentStub()
    lockBodyScroll()
    lockBodyScroll()
    unlockBodyScroll()
    expect(isBodyScrollLocked()).toBe(true)
    expect(style.overflow).toBe('hidden')
    unlockBodyScroll()
    expect(isBodyScrollLocked()).toBe(false)
  })

  it('补偿滚动条间隙', () => {
    const style = installDocumentStub({ scrollbarGap: 15 })
    lockBodyScroll()
    expect(style.paddingRight).toBe('15px')
    unlockBodyScroll()
    expect(style.paddingRight).toBe('')
  })
})
