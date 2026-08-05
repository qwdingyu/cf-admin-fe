import { describe, expect, it } from 'vitest'
import { resolveAdminT } from '../src/utils/i18n'

describe('resolveAdminT', () => {
  it('无 proxy 时返回 fallback', () => {
    expect(resolveAdminT(undefined, 'any.key', '默认')).toBe('默认')
    expect(resolveAdminT(null, 'any.key', '默认')).toBe('默认')
  })

  it('$t 返回有效文案时使用翻译', () => {
    const proxy = {
      $t: (key: string) => (key === 'adminLayout.logout' ? 'Log out' : key),
    }
    expect(resolveAdminT(proxy, 'adminLayout.logout', '退出')).toBe('Log out')
  })

  it('$t 返回 key 本身时回退 fallback', () => {
    const proxy = { $t: (key: string) => key }
    expect(resolveAdminT(proxy, 'missing.key', '回退')).toBe('回退')
  })

  it('$te 为 false 时直接 fallback（不调用 $t 结果）', () => {
    let tCalled = false
    const proxy = {
      $te: () => false,
      $t: () => {
        tCalled = true
        return 'should-not-use'
      },
    }
    expect(resolveAdminT(proxy, 'x', 'fallback')).toBe('fallback')
    expect(tCalled).toBe(false)
  })

  it('支持 params 传给 $t', () => {
    const proxy = {
      $t: (_key: string, params?: Record<string, unknown>) =>
        `范围 ${params?.min} ~ ${params?.max}`,
    }
    expect(resolveAdminT(proxy, 'adminConfigField.range', 'x', { min: '1', max: '2' })).toBe(
      '范围 1 ~ 2',
    )
  })

  it('$t 抛错时回退 fallback', () => {
    const proxy = {
      $t: () => {
        throw new Error('i18n boom')
      },
    }
    expect(resolveAdminT(proxy, 'k', '安全')).toBe('安全')
  })
})
