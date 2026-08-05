import { describe, expect, it } from 'vitest'
import { formatCents, normalizeCents, parseYuanToCents } from '../src/utils/currency-cents'

describe('货币分转换', () => {
  it('normalizeCents 仅保留安全整数', () => {
    expect(normalizeCents(100)).toBe(100)
    // 数字字符串会先经 Number() 转换，再判断 isSafeInteger
    expect(normalizeCents('50')).toBe(50)
    expect(normalizeCents(1.5)).toBe(0)
    expect(normalizeCents(null)).toBe(0)
    expect(normalizeCents(Number.NaN)).toBe(0)
  })


  it('formatCents 使用两位小数', () => {
    expect(formatCents(0)).toBe('0.00')
    expect(formatCents(123)).toBe('1.23')
    expect(formatCents(100)).toBe('1.00')
  })

  it('parseYuanToCents 拒绝空值/非法值', () => {
    expect(parseYuanToCents('')).toBeNull()
    expect(parseYuanToCents('  ')).toBeNull()
    expect(parseYuanToCents('abc')).toBeNull()
    expect(parseYuanToCents('1.23')).toBe(123)
    expect(parseYuanToCents('10')).toBe(1000)
  })
})
