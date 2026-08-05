import { describe, expect, it } from 'vitest'
import { useTablePagination } from '@usethink/cf-admin-fe'

describe('useTablePagination（kit 导出）', () => {
  it('破坏性刷新后收敛到最后一个有效页码', () => {
    const pagination = useTablePagination({ initialLimit: 2 })
    pagination.setTotal(5)
    pagination.setPage(3)

    expect(pagination.setTotal(4)).toBe(true)
    expect(pagination.page.value).toBe(2)
    expect(pagination.totalPages.value).toBe(2)
  })

  it('规范化无效总数且不产生无效页码', () => {
    const pagination = useTablePagination({ initialPage: 4, initialLimit: 20 })

    expect(pagination.setTotal(-10)).toBe(true)
    expect(pagination.page.value).toBe(1)
    expect(pagination.total.value).toBe(0)
  })

  it('忽略非有限页码与无效页大小', () => {
    const pagination = useTablePagination({ initialLimit: 20 })
    pagination.setTotal(100)
    pagination.setPage(3)

    pagination.setPage(Number.NaN)
    pagination.setLimit(0)

    expect(pagination.page.value).toBe(3)
    expect(pagination.limit.value).toBe(20)
    expect(pagination.offset.value).toBe(40)
  })

  it('使用整数页码与页大小', () => {
    const pagination = useTablePagination({ initialLimit: 20 })
    pagination.setTotal(100)

    pagination.setPage(2.9)
    pagination.setLimit(10.8)

    expect(pagination.page.value).toBe(1)
    expect(pagination.limit.value).toBe(10)
  })
})
