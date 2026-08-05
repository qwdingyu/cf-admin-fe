import { describe, expect, it } from 'vitest'
import { safeCsvCell } from '../src/utils/csv-export'

describe('安全 CSV 单元格', () => {
  it('普通文本加引号', () => {
    expect(safeCsvCell('hello')).toBe('"hello"')
  })

  it('内部引号加倍', () => {
    expect(safeCsvCell('a"b')).toBe('"a""b"')
  })

  it('中和公式注入起始字符', () => {
    expect(safeCsvCell('=1+1')).toBe('"\t=1+1"')
    expect(safeCsvCell('+cmd')).toBe('"\t+cmd"')
    expect(safeCsvCell('-1')).toBe('"\t-1"')
    expect(safeCsvCell('@sum')).toBe('"\t@sum"')
  })
})
