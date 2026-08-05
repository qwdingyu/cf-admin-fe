import { describe, expect, it } from 'vitest'
import { toErrorMessage } from '../src/utils/error-message'

describe('toErrorMessage', () => {
  it('读取 Error.message', () => {
    expect(toErrorMessage(new Error('boom'))).toBe('boom')
  })

  it('Error.message 为空时使用回退值', () => {
    expect(toErrorMessage(new Error(''), 'fallback')).toBe('fallback')
    expect(toErrorMessage(new Error('   '), 'fallback')).toBe('fallback')
  })

  it('接受普通字符串', () => {
    expect(toErrorMessage('  hi  ')).toBe('hi')
    expect(toErrorMessage('', 'fb')).toBe('fb')
  })

  it('从普通对象读取 message', () => {
    expect(toErrorMessage({ message: 'obj' })).toBe('obj')
    expect(toErrorMessage({ message: 1 }, 'fb')).toBe('fb')
  })

  it('无回退值时字符串化其他值', () => {
    expect(toErrorMessage(42)).toBe('42')
    expect(toErrorMessage(null)).toBe('')
    expect(toErrorMessage(undefined, 'x')).toBe('x')
  })

  it('存在 Error message 时优先于回退值', () => {
    expect(toErrorMessage(new Error('real'), 'load failed')).toBe('real')
  })
})
