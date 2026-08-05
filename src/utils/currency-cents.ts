/**
 * 供管理表单使用的纯最小单位（分）辅助函数。
 * 不依赖产品资金库 — 人民币风格 2 位小数主单位。
 * 使用多币种的产品应保留 `@shared/money`，仅对 ConfigField 风格的整数分字段
 * 重新导出或包装这些函数。
 */

/** 将未知值强制转换为安全的整数分；否则返回 0。 */
export function normalizeCents(value: unknown): number {
  const cents = Number(value)
  return Number.isSafeInteger(cents) ? cents : 0
}

/** 分 → 保留 2 位小数的主单位字符串（`123` → `"1.23"`）。 */
export function formatCents(cents: number | unknown): string {
  if (!Number.isFinite(Number(cents))) return '0.00'
  return (normalizeCents(cents) / 100).toFixed(2)
}

/**
 * 主单位字符串 → 整数分。
 * 空 / 非数字 → `null`，让调用方可以拒绝非法输入
 * （避免意外把 `"50"` 元写成 50 分）。
 */
export function parseYuanToCents(yuan: string): number | null {
  if (!yuan.trim()) return null
  const num = Number.parseFloat(yuan)
  if (!Number.isFinite(num)) return null
  return Math.round(num * 100)
}
