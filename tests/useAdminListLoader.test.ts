import { describe, expect, it, vi } from 'vitest'
import { useAdminListLoader } from '../src/composables/useAdminListLoader'

describe('useAdminListLoader', () => {
  it('runLoad 设置 loading、清除错误并成功', async () => {
    const loader = useAdminListLoader()
    expect(loader.loading.value).toBe(false)

    const ok = await loader.runLoad(async () => {
      expect(loader.loading.value).toBe(true)
      expect(loader.loadError.value).toBe('')
    })

    expect(ok).toBe(true)
    expect(loader.loading.value).toBe(false)
    expect(loader.loadError.value).toBe('')
  })

  it('runLoad 将错误捕获到 loadError', async () => {
    const loader = useAdminListLoader()
    const ok = await loader.runLoad(async () => {
      throw new Error('boom')
    })
    expect(ok).toBe(false)
    expect(loader.loadError.value).toBe('boom')
    expect(loader.loading.value).toBe(false)
  })

  it('在更新的 beginLoad 之后忽略过期成功', async () => {
    const loader = useAdminListLoader()
    let resolveFirst!: () => void
    const firstGate = new Promise<void>((r) => {
      resolveFirst = r
    })

    const first = loader.runLoad(async ({ isStale }) => {
      await firstGate
      if (isStale()) return
      throw new Error('should not apply')
    })

    const second = loader.runLoad(async () => {
      /* 新请求优先 */
    })

    resolveFirst()
    expect(await first).toBe(false)
    expect(await second).toBe(true)
    expect(loader.loadError.value).toBe('')
    expect(loader.loading.value).toBe(false)
  })

  it('手动 begin/fail/finish 可用于自定义流程', () => {
    const loader = useAdminListLoader()
    const a = loader.beginLoad()
    const b = loader.beginLoad()
    expect(loader.isStale(a)).toBe(true)
    expect(loader.failLoad(a, 'old')).toBe(false)
    expect(loader.failLoad(b, 'new')).toBe(true)
    expect(loader.loadError.value).toBe('new')
    loader.finishLoad(b)
    expect(loader.loading.value).toBe(false)
  })

  it('invalidate 丢弃进行中的工作', async () => {
    const loader = useAdminListLoader()
    const p = loader.runLoad(async () => {
      loader.invalidate()
    })
    expect(await p).toBe(false)
    expect(loader.loading.value).toBe(false)
  })

  it('onError 自定义错误消息', async () => {
    const loader = useAdminListLoader()
    await loader.runLoad(
      async () => {
        throw new Error('raw')
      },
      { onError: () => '友好错误' },
    )
    expect(loader.loadError.value).toBe('友好错误')
  })

  it('支持 setTotal 式重试后的嵌套重新加载', async () => {
    const loader = useAdminListLoader()
    const calls: number[] = []
    let attempt = 0

    async function loadData() {
      await loader.runLoad(async ({ isStale }) => {
        attempt += 1
        calls.push(attempt)
        if (attempt === 1) {
          // 模拟 pagination.setTotal 强制重新加载
          await loadData()
          if (isStale()) return
        }
      })
    }

    await loadData()
    expect(calls).toEqual([1, 2])
    expect(loader.loading.value).toBe(false)
  })
})
