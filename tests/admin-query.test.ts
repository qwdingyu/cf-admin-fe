import { describe, expect, it } from 'vitest'
import { applyAdminOffsetParams, buildAdminOffsetParams } from '../src/utils/admin-query'

describe('buildAdminOffsetParams', () => {
  it('第 1 页 offset 为 0', () => {
    expect(buildAdminOffsetParams(1, 20)).toEqual({ limit: '20', offset: '0' })
  })

  it('第 3 页、每页 10 → offset 20', () => {
    expect(buildAdminOffsetParams(3, 10)).toEqual({ limit: '10', offset: '20' })
  })

  it('非法页码/条数回退', () => {
    expect(buildAdminOffsetParams(0, -5)).toEqual({ limit: '20', offset: '0' })
    expect(buildAdminOffsetParams(NaN, 15, { fallbackLimit: 15 })).toEqual({
      limit: '15',
      offset: '0',
    })
  })
})

describe('applyAdminOffsetParams', () => {
  it('写入并覆盖已有键', () => {
    const params = new URLSearchParams({ limit: '1', offset: '9', status: 'active' })
    applyAdminOffsetParams(params, 2, 25)
    expect(params.get('limit')).toBe('25')
    expect(params.get('offset')).toBe('25')
    expect(params.get('status')).toBe('active')
  })
})
