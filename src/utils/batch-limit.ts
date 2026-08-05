/**
 * 在调用服务端批量接口前，守卫管理端的多选数量。
 * cf-auth（及 docs/020 风格 API）通常每次请求上限为 20 条。
 */

export const DEFAULT_ADMIN_BATCH_LIMIT = 20

export type AdminBatchLimitOk = {
  ok: true
  count: number
  limit: number
}

export type AdminBatchLimitExceeded = {
  ok: false
  count: number
  limit: number
  message: string
}

export type AdminBatchLimitCheck = AdminBatchLimitOk | AdminBatchLimitExceeded

export type CheckAdminBatchLimitOptions = {
  /** 每次请求的最大条数；默认 {@link DEFAULT_ADMIN_BATCH_LIMIT} */
  limit?: number
  /**
   * 默认中文消息中的单位词，如 `人` / `条` / `个`。
   * 设置了 `message` 时忽略。
   */
  unit?: string
  /** 超限时的完整覆盖消息 */
  message?: string
}

function defaultOverLimitMessage(limit: number, unit?: string): string {
  if (unit) return `单次最多 ${limit} ${unit}，请缩小选择`
  return `单次最多 ${limit} 条，请缩小选择`
}

/**
 * @param selection - 选中的 id 列表，或预先计算好的数量
 */
export function checkAdminBatchLimit(
  selection: readonly unknown[] | number,
  options: CheckAdminBatchLimitOptions = {},
): AdminBatchLimitCheck {
  const count = typeof selection === 'number' ? selection : selection.length
  const limit = options.limit ?? DEFAULT_ADMIN_BATCH_LIMIT

  if (count <= limit) {
    return { ok: true, count, limit }
  }

  return {
    ok: false,
    count,
    limit,
    message: options.message ?? defaultOverLimitMessage(limit, options.unit),
  }
}
