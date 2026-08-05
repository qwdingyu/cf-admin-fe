/**
 * 在调用服务端批量接口前，守卫管理端的多选数量。
 *
 * 默认上限 {@link DEFAULT_ADMIN_BATCH_LIMIT}（20）对齐 **cf-auth** / docs 风格 API。
 * 后端若为 `z.array(...).max(N)` 且 N≠20（例如 cf-shop 订单/卡密/日志批量 **200**），
 * 必须传入 `options.limit: N`，否则会在未达后端上限前误拦，或（反过来）默认过宽时漏拦。
 *
 * 单位词 `unit` 只影响默认中文提示；完整文案可用 `message` 覆盖。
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
 * @param options.limit - 单次最大条数；省略则用 {@link DEFAULT_ADMIN_BATCH_LIMIT}（20）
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
