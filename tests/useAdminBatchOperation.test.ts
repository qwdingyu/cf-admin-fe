import { describe, expect, it, vi } from 'vitest'
import { useAdminBatchOperation } from '@usethink/cf-admin-fe'

describe('useAdminBatchOperation（kit 导出）', () => {
  it('跟踪进度并返回失败项以支持定向重试', async () => {
    const batch = useAdminBatchOperation()
    const action = vi.fn(async (item: string) => {
      if (item === 'b') throw new Error('failed')
    })

    const result = await batch.runSequential(['a', 'b', 'c'], action)

    expect(result).toEqual({
      total: 3,
      success: 2,
      failed: 1,
      failedItems: ['b'],
    })
    expect(batch.completed.value).toBe(3)
    expect(batch.total.value).toBe(3)
    expect(batch.operating.value).toBe(false)
  })

  it('拒绝重叠运行，不启动第二次操作', async () => {
    let release!: () => void
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })
    const batch = useAdminBatchOperation()
    const first = batch.runSequential(['a'], () => pending)

    expect(await batch.runSequential(['b'], async () => undefined)).toBeNull()
    release()
    await first
  })
})
