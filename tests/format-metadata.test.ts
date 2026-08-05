import { describe, expect, it } from 'vitest'
import { formatMetadata } from '../src/utils/format-metadata'

describe('formatMetadata', () => {
  it('格式化为缩进 JSON', () => {
    const result = formatMetadata({ key: 'value', num: 42 })
    expect(result).toBe('{\n  "key": "value",\n  "num": 42\n}')
  })

  it('空对象返回 {}', () => {
    expect(formatMetadata({})).toBe('{}')
  })

  it('异常时回退为 String()', () => {
    const circular: Record<string, unknown> = { a: {} }
    circular.a = circular
    const result = formatMetadata(circular)
    expect(result).toBe('[object Object]')
  })
})