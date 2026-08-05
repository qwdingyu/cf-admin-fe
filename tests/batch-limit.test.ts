import { describe, expect, it } from 'vitest'
import {
  checkAdminBatchLimit,
  DEFAULT_ADMIN_BATCH_LIMIT,
} from '../src/utils/batch-limit'

describe('检查管理批量限制', () => {
  it('导出默认限制 20', () => {
    expect(DEFAULT_ADMIN_BATCH_LIMIT).toBe(20)
  })

  it('接受未超过限制的数组', () => {
    const ids = Array.from({ length: 20 }, (_, i) => i)
    expect(checkAdminBatchLimit(ids)).toEqual({
      ok: true,
      count: 20,
      limit: 20,
    })
  })

  it('拒绝超过限制的数组并使用默认消息', () => {
    const ids = Array.from({ length: 21 }, (_, i) => String(i))
    expect(checkAdminBatchLimit(ids)).toEqual({
      ok: false,
      count: 21,
      limit: 20,
      message: '单次最多 20 条，请缩小选择',
    })
  })

  it('支持数字数量、自定义限制、单位和消息', () => {
    expect(checkAdminBatchLimit(3, { limit: 2, unit: '人' })).toEqual({
      ok: false,
      count: 3,
      limit: 2,
      message: '单次最多 2 人，请缩小选择',
    })
    expect(
      checkAdminBatchLimit(9, { limit: 5, message: 'too many' }),
    ).toEqual({
      ok: false,
      count: 9,
      limit: 5,
      message: 'too many',
    })
    expect(checkAdminBatchLimit(0)).toEqual({ ok: true, count: 0, limit: 20 })
  })
})
