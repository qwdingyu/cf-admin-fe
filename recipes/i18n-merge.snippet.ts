/**
 * RECIPE — 合并工具包消息种子，使 ConfigField / Pagination / Confirm 在新产品
 * 上不会显示原始 key。冲突时产品宿主 key 始终优先。
 *
 * 示例（vue-i18n）：
 *
 *   import { mergeAdminKitMessages } from '@usethink/cf-admin-fe/i18n'
 *   import zhHost from './zh-CN'
 *   import enHost from './en'
 *
 *   const i18n = createI18n({
 *     locale: 'zh-CN',
 *     messages: {
 *       'zh-CN': mergeAdminKitMessages(zhHost, 'zh-CN'),
 *       en: mergeAdminKitMessages(enHost, 'en'),
 *     },
 *   })
 */
import { mergeAdminKitMessages } from '@usethink/cf-admin-fe/i18n'

export function withAdminKitI18n<T extends Record<string, unknown>>(
  zhHost: T,
  enHost: T,
): { 'zh-CN': T; en: T } {
  return {
    'zh-CN': mergeAdminKitMessages(zhHost, 'zh-CN'),
    en: mergeAdminKitMessages(enHost, 'en'),
  }
}
