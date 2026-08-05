import { describe, expect, it } from 'vitest'
import {
  dateTimeLocalToIso,
  formatDate,
  formatIpFingerprint,
  isoToDateTimeLocal,
  toDateTimeLocalValue,
} from '../src/utils/datetime'

describe('日期时间工具', () => {
  it('formatDate 为空时返回破折号', () => {
    expect(formatDate()).toBe('-')
    expect(formatDate(null)).toBe('-')
    expect(formatDate('')).toBe('-')
  })

  it('formatDate 将合法 ISO 格式化为本地挂钟时间字符串', () => {
    const out = formatDate('2024-01-15T08:30:45.000Z')
    expect(out).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  })

  it('formatDate 非法时返回原值', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })

  it('formatDate 接受 Date 实例', () => {
    const out = formatDate(new Date('2024-01-15T08:30:45.000Z'))
    expect(out).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  })

  it('toDateTimeLocalValue / isoToDateTimeLocal 往返形状', () => {
    expect(toDateTimeLocalValue('')).toBe('')
    expect(isoToDateTimeLocal(null)).toBe('')
    const local = toDateTimeLocalValue('2024-06-01T12:00:00.000Z')
    expect(local).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  })

  it('dateTimeLocalToIso 生成 ISO 或原样透传', () => {
    expect(dateTimeLocalToIso('')).toBe('')
    const iso = dateTimeLocalToIso('2024-06-01T12:00')
    expect(iso === '' || !Number.isNaN(Date.parse(iso))).toBe(true)
  })

  it('formatIpFingerprint 缩短长值', () => {
    expect(formatIpFingerprint(null)).toBe('-')
    expect(formatIpFingerprint('short')).toBe('short')
    const long = 'abcdef0123456789abcdef0123456789'
    expect(formatIpFingerprint(long)).toBe(`${long.slice(0, 10)}...${long.slice(-6)}`)
  })
})

