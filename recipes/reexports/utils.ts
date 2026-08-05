/**
 * 产品侧再导出示例：`src/lib/csv-export.ts`、`body-scroll-lock.ts`、
 * `composables/useFormat.ts`（日期 + 错误/批量助手等）。
 */

export {
  formatDate,
  toDateTimeLocalValue,
  dateTimeLocalToIso,
  isoToDateTimeLocal,
  formatIpFingerprint,
  downloadCsv,
  safeCsvCell,
  lockBodyScroll,
  unlockBodyScroll,
  isBodyScrollLocked,
  normalizeCents,
  formatCents,
  parseYuanToCents,
  createAdminUnauthorizedHandler,
  decideAdminRouteAccess,
  resolveAdminLoginRedirect,
  toErrorMessage,
  resolveBatchToastType,
  buildBatchToast,
  checkAdminBatchLimit,
  DEFAULT_ADMIN_BATCH_LIMIT,
  formatMetadata,
  buildAdminOffsetParams,
  applyAdminOffsetParams,
} from '@usethink/cf-admin-fe/utils'
