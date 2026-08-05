import { describe, expect, it } from 'vitest'
import { useNow } from '../src/composables/useNow'

describe('useNow', () => {
  it('returns nowMs as a number', () => {
    const { nowMs } = useNow()
    expect(typeof nowMs.value).toBe('number')
    expect(nowMs.value).toBeGreaterThan(0)
  })
})