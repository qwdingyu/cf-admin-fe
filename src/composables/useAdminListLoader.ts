import { ref, type Ref } from 'vue'

export type UseAdminListLoaderOptions = {
  /** 初始加载状态（默认 false）。 */
  initialLoading?: boolean
}

export type AdminListLoadContext = {
  /** 本次尝试的单调递增序号。 */
  sequence: number
  /** 若有更新的加载已开始（或调用了 invalidate），返回 true。 */
  isStale: () => boolean
}

export type AdminListRunLoadOptions = {
  /**
   * 将抛出的错误映射为面向用户的 loadError 字符串。
   * 默认：Error.message 或 String(err)。
   */
  onError?: (err: unknown) => string
}

export type UseAdminListLoaderReturn = {
  loading: Ref<boolean>
  loadError: Ref<string>
  /** 递增序号、置 loading 为 true、清空 loadError；返回本次尝试的序号。 */
  beginLoad: () => number
  isStale: (sequence: number) => boolean
  /** 仅当序号仍为最新时清除 loading。 */
  finishLoad: (sequence: number) => void
  /**
   * 若序号仍为最新则记录错误信息。
   * @returns 错误是否已生效（未被判定为过期）
   */
  failLoad: (sequence: number, message: string) => boolean
  /**
   * 完整且竞态安全的加载流程：begin → work → catch → finish。
   * work 内部在 await 之后应通过 `ctx.isStale()` 提前返回。
   * @returns 若尝试未抛错且 try 结束时未过期，返回 true
   */
  runLoad: (
    work: (ctx: AdminListLoadContext) => void | Promise<void>,
    options?: AdminListRunLoadOptions,
  ) => Promise<boolean>
  /** 使进行中的加载失效（例如组件卸载时）。 */
  invalidate: () => void
}

function defaultErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message
  if (typeof err === 'string' && err) return err
  return 'Load failed'
}

/**
 * 后台列表通用的加载生命周期：loading / loadError / 竞态安全的序号。
 * 业务请求、列定义、筛选逻辑保留在产品页面中。
 */
export function useAdminListLoader(
  options: UseAdminListLoaderOptions = {},
): UseAdminListLoaderReturn {
  const loading = ref(options.initialLoading ?? false)
  const loadError = ref('')
  let loadSequence = 0

  function beginLoad(): number {
    const sequence = ++loadSequence
    loading.value = true
    loadError.value = ''
    return sequence
  }

  function isStale(sequence: number): boolean {
    return sequence !== loadSequence
  }

  function finishLoad(sequence: number): void {
    if (sequence === loadSequence) loading.value = false
  }

  function failLoad(sequence: number, message: string): boolean {
    if (sequence !== loadSequence) return false
    loadError.value = message
    return true
  }

  async function runLoad(
    work: (ctx: AdminListLoadContext) => void | Promise<void>,
    runOptions: AdminListRunLoadOptions = {},
  ): Promise<boolean> {
    const sequence = beginLoad()
    const ctx: AdminListLoadContext = {
      sequence,
      isStale: () => isStale(sequence),
    }
    try {
      await work(ctx)
      if (isStale(sequence)) return false
      return true
    } catch (err) {
      if (isStale(sequence)) return false
      loadError.value = runOptions.onError?.(err) ?? defaultErrorMessage(err)
      return false
    } finally {
      finishLoad(sequence)
    }
  }

  function invalidate(): void {
    loadSequence += 1
    loading.value = false
  }

  return {
    loading,
    loadError,
    beginLoad,
    isStale,
    finishLoad,
    failLoad,
    runLoad,
    invalidate,
  }
}
