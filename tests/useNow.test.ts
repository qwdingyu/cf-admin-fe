import { describe, expect, it } from 'vitest'
import { useNow } from '../src/composables/useNow'

describe('useNow', () => {
  it('返回数字类型的 nowMs', () => {
    const { nowMs } = useNow()
    expect(typeof nowMs.value).toBe('number')
    expect(nowMs.value).toBeGreaterThan(0)
  })
})