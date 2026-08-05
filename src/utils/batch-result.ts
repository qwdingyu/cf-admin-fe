/**
 * 供管理端批量操作 toast / 汇总文案使用的纯辅助函数。
 *
 * 各产品在 i18n 键和成功文案上存在差异；kit 只负责判定
 * 成功/失败基调，以及可选的 `{success}` / `{failed}` / `{count}` 填充。
 */

export type AdminBatchCounts = {
  success: number
  failed: number
}

export type AdminBatchToast = {
  message: string
  type: 'success' | 'error'
}

export function hasBatchFailures(result: AdminBatchCounts): boolean {
  return (result.failed ?? 0) > 0
}

export function resolveBatchToastType(result: AdminBatchCounts): 'success' | 'error' {
  return hasBatchFailures(result) ? 'error' : 'success'
}

/**
 * 在模板中替换 `{success}`、`{failed}` 和 `{count}`（success 的别名）。
 * 不依赖 vue-i18n — 产品可传入已翻译好的模板。
 */
export function formatBatchCountsMessage(
  template: string,
  result: AdminBatchCounts,
): string {
  const success = String(result.success ?? 0)
  const failed = String(result.failed ?? 0)
  // 使用 split/join 使 TS lib 目标保持在 ES2021 以下（产品 vue-tsc 消费方）。
  return template
    .split('{success}')
    .join(success)
    .split('{failed}')
    .join(failed)
    .split('{count}')
    .join(success)
}

/**
 * 从混合/成功模板构建 toast 载荷。
 *
 * @example
 * buildBatchToast(res, {
 *   mixed: '完成：成功 {success}，失败 {failed}',
 *   success: '已处理 {count} 条',
 * })
 */
export function buildBatchToast(
  result: AdminBatchCounts,
  templates: {
    /** 当存在任一失败项时 */
    mixed: string
    /** 当失败数 === 0 时 */
    success: string
  },
): AdminBatchToast {
  const type = resolveBatchToastType(result)
  const message = formatBatchCountsMessage(
    type === 'error' ? templates.mixed : templates.success,
    result,
  )
  return { message, type }
}

/**
 * cf-auth 管理端页面大量使用的默认中文混合汇总文案。
 * 有产品 i18n 时优先使用；这是零依赖的回退方案。
 */
export function formatDefaultBatchMixedMessage(
  result: AdminBatchCounts,
  prefix = '完成',
): string {
  return formatBatchCountsMessage(`${prefix}：成功 {success}，失败 {failed}`, result)
}
