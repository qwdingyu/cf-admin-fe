import { describe, expect, it } from 'vitest'
import { isOtpComplete, normalizeOtpDigits, OTP_CODE_LENGTH } from '../src/utils/otp-input'

describe('normalizeOtpDigits', () => {
  it('移除非数字字符', () => {
    expect(normalizeOtpDigits('12-34 ab')).toBe('1234')
    expect(normalizeOtpDigits('')).toBe('')
    expect(normalizeOtpDigits('  ')).toBe('')
  })

  it('截断到 OTP_CODE_LENGTH', () => {
    expect(normalizeOtpDigits('123456789')).toBe('123456')
    expect(normalizeOtpDigits('1'.repeat(10), OTP_CODE_LENGTH).length).toBe(6)
  })
})

describe('isOtpComplete', () => {
  it('6 位字符串返回 true', () => {
    expect(isOtpComplete('123456')).toBe(true)
    expect(isOtpComplete(normalizeOtpDigits('12 34 56'))).toBe(true)
  })

  it('不完整的字符串返回 false', () => {
    expect(isOtpComplete('12345')).toBe(false)
    expect(isOtpComplete('')).toBe(false)
  })
})