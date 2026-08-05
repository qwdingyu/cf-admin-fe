/**
 * 管理端列表常用的 offset 分页查询字段（**字符串**形态）。
 *
 * 适用：URLSearchParams / query string（如 lottery 平台审计、租户、webhook、兑换码）。
 * 不适用：类型化 filter / JSON body 需要 **number** 的 limit/offset（如 shop 余额/充值/代金券）—
 * 那些场景请产品手写 `offset: (page - 1) * limit`，不要把本函数的 string 结果硬塞进 number 字段。
 *
 * 过滤器键名因产品而异，只抽取这两项稳定字段。
 * 完整对照见 docs/002 §5.8。
 */

export type AdminOffsetParams = {
  limit: string
  offset: string
}

/**
 * 由 1-based 页码与每页条数生成 **字符串化** 的 limit/offset（便于 URLSearchParams）。
 * 非法页码回退为 1；非法 limit 回退为 20。
 *
 * @returns `{ limit: string, offset: string }` — 不是 number
 */
export function buildAdminOffsetParams(
  page: number,
  limit: number,
  options?: { fallbackLimit?: number },
): AdminOffsetParams {
  const fallbackLimit = options?.fallbackLimit ?? 20
  const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1
  const safeLimit =
    Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : fallbackLimit
  return {
    limit: String(safeLimit),
    offset: String((safePage - 1) * safeLimit),
  }
}

/**
 * 将 limit/offset 写入已有 URLSearchParams（会覆盖同名键）。
 */
export function applyAdminOffsetParams(
  params: URLSearchParams,
  page: number,
  limit: number,
  options?: { fallbackLimit?: number },
): URLSearchParams {
  const built = buildAdminOffsetParams(page, limit, options)
  params.set('limit', built.limit)
  params.set('offset', built.offset)
  return params
}
