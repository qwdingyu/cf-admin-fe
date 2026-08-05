import { describe, expect, it } from 'vitest'
import { isOtpComplete, normalizeOtpDigits, OTP_CODE_LENGTH } from '../src/utils/otp-input'

describe('normalizeOtpDigits', () => {
  it('removes non-digit characters', () => {
    expect(normalizeOtpDigits('12-34 ab')).toBe('1234')
    expect(normalizeOtpDigits('')).toBe('')
    expect(normalizeOtpDigits('  ')).toBe('')
  })

  it('truncates to OTP_CODE_LENGTH', () => {
    expect(normalizeOtpDigits('123456789')).toBe('123456')
    expect(normalizeOtpDigits('1'.repeat(10), OTP_CODE_LENGTH).length).toBe(6)
  })
})

describe('isOtpComplete', () => {
  it('returns true for 6-digit strings', () => {
    expect(isOtpComplete('123456')).toBe(true)
    expect(isOtpComplete(normalizeOtpDigits('12 34 56'))).toBe(true)
  })

  it('returns false for incomplete strings', () => {
    expect(isOtpComplete('12345')).toBe(false)
    expect(isOtpComplete('')).toBe(false)
  })
})