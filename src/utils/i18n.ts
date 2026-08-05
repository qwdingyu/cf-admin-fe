/**
 * 套件组件统一 i18n 回退（vue-i18n 为 optional peer）。
 *
 * - 有 `$t` 且返回非 key 本身 → 用翻译
 * - 有 `$te` 且 key 不存在 → 直接 fallback（避免 vue-i18n 警告/返回 key）
 * - 无 i18n 或抛错 → fallback
 *
 * 切勿把后端自由文本当 fallback 里的插值模板（裸 `@` / `{}` 可能被 i18n 解析）。
 */
import { getCurrentInstance } from 'vue'

export type AdminI18nProxy = {
  $t?: (key: string, params?: Record<string, unknown>) => unknown
  $te?: (key: string) => boolean
} | null | undefined

/**
 * 纯函数：可在单测中直接注入 proxy，不依赖 setup。
 */
export function resolveAdminT(
  proxy: AdminI18nProxy,
  key: string,
  fallback: string,
  params?: Record<string, unknown>,
): string {
  try {
    if (typeof proxy?.$te === 'function' && !proxy.$te(key)) return fallback
    if (typeof proxy?.$t === 'function') {
      const out = params !== undefined ? proxy.$t(key, params) : proxy.$t(key)
      if (typeof out === 'string' && out !== key) return out
    }
  } catch {
    /* 无 i18n 或运行时错误 */
  }
  return fallback
}

/**
 * 从当前组件实例的 appContext.globalProperties 读取 `$t` / `$te`。
 * 使用 globalProperties 而非 `proxy.$t`，避免未安装 vue-i18n 时访问实例代理触发 Vue warn。
 * 勿在模块顶层调用。
 */
export function tKit(
  key: string,
  fallback: string,
  params?: Record<string, unknown>,
): string {
  const instance = getCurrentInstance()
  const gp = instance?.appContext.config.globalProperties as
    | Record<string, unknown>
    | undefined
  const proxy: AdminI18nProxy = gp
    ? {
        $t: typeof gp.$t === 'function'
          ? (gp.$t as (k: string, p?: Record<string, unknown>) => unknown).bind(gp)
          : undefined,
        $te: typeof gp.$te === 'function'
          ? (gp.$te as (k: string) => boolean).bind(gp)
          : undefined,
      }
    : undefined
  return resolveAdminT(proxy, key, fallback, params)
}
