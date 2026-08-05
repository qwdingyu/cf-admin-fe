/**
 * @usethink/cf-admin-fe — CF 产品族 Vue 3 管理端基础套件。
 *
 * - 组合式：根入口或 `@usethink/cf-admin-fe/composables`
 * - 组件：`@usethink/cf-admin-fe/components`
 * - 工具：`@usethink/cf-admin-fe/utils`
 * - 样式：`import '@usethink/cf-admin-fe/styles'`
 */

export {
  useTablePagination,
  type UseTablePaginationOptions,
  type UseTablePaginationReturn,
} from './composables/useTablePagination'

export {
  useTableSelection,
  type UseTableSelectionOptions,
} from './composables/useTableSelection'

export {
  useConfirmDialog,
  type ConfirmOptionDef,
  type ConfirmAskOptions,
  type ConfirmResult,
} from './composables/useConfirmDialog'

export {
  useToast,
  MAX_TOASTS,
  type ToastType,
  type ToastItem,
} from './composables/useToast'

export {
  useAdminBatchOperation,
  type AdminBatchOperationResult,
} from './composables/useAdminBatchOperation'

export {
  writeClipboardText,
  copyText,
  copyWithToast,
  type CopyWithToastOptions,
} from './composables/useClipboard'

export {
  createAdminTokenSession,
  useAdminTokenSession,
  parseStoredAdminToken,
  readAdminTokenFromStorage,
  DEFAULT_ADMIN_TOKEN_TTL_MS,
  type StoredAdminToken,
  type CreateAdminTokenSessionOptions,
  type AdminTokenSession,
} from './composables/createAdminTokenSession'

export {
  createAdminFlagSession,
  readAdminFlagFromStorage,
  writeAdminFlagToStorage,
  DEFAULT_ADMIN_FLAG_TRUTHY,
  type CreateAdminFlagSessionOptions,
  type AdminFlagSession,
} from './composables/createAdminFlagSession'

export {
  createAdminRequest,
  createAdminRequestRaw,
  AdminRequestError,
  type CreateAdminRequestOptions,
  type AdminRequestCallOptions,
  type AdminRequestFn,
  type AdminRequestRawFn,
  type AdminRequestResultMode,
} from './composables/createAdminRequest'

export {
  useAdminSidebar,
  type UseAdminSidebarOptions,
  type UseAdminSidebarReturn,
} from './composables/useAdminSidebar'

export {
  useAdminListLoader,
  type UseAdminListLoaderOptions,
  type UseAdminListLoaderReturn,
  type AdminListLoadContext,
  type AdminListRunLoadOptions,
} from './composables/useAdminListLoader'

export {
  useNow,
} from './composables/useNow'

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
  __resetBodyScrollLockForTests,
  normalizeCents,
  formatCents,
  parseYuanToCents,
  createAdminUnauthorizedHandler,
  decideAdminRouteAccess,
  resolveAdminLoginRedirect,
  groupDefinitionsByName,
  countSectionItems,
  buildActiveGroupedDefinitions,
  countAdvancedItems,
  resolveSystemConfigSectionId,
  getSystemConfigSection,
  listedSystemConfigGroups,
  auditSystemConfigSectionCoverage,
  toErrorMessage,
  hasBatchFailures,
  resolveBatchToastType,
  formatBatchCountsMessage,
  buildBatchToast,
  formatDefaultBatchMixedMessage,
  DEFAULT_ADMIN_BATCH_LIMIT,
  checkAdminBatchLimit,
  formatMetadata,
  buildAdminOffsetParams,
  applyAdminOffsetParams,
  resolveAdminT,
  tKit,
} from './utils'

export type { AdminI18nProxy } from './utils'

export {
  normalizeOtpDigits,
  isOtpComplete,
  OTP_CODE_LENGTH,
} from './utils/otp-input'

export type {
  CreateAdminUnauthorizedHandlerOptions,
  AdminRouteAuthDecision,
  DecideAdminRouteAccessOptions,
  ResolveAdminLoginRedirectOptions,
  SystemConfigDefinitionLike,
  SystemConfigSectionLike,
  SystemConfigGroupedBlock,
  BuildActiveGroupedOptions,
  SystemConfigCoverageAudit,
  AdminBatchCounts,
  AdminBatchToast,
  AdminBatchLimitOk,
  AdminBatchLimitExceeded,
  AdminBatchLimitCheck,
  CheckAdminBatchLimitOptions,
  AdminOffsetParams,
} from './utils'

export {
  adminKitMessages,
  adminKitMessagesZhCN,
  adminKitMessagesEn,
  mergeAdminKitMessages,
} from './i18n'

export type { AdminKitLocale, AdminKitMessageTree } from './i18n'

export type {
  AdminConfigFieldType,
  AdminConfigFieldUnit,
  AdminSystemConfigFieldDefinition,
  AdminSystemConfigDefinition,
  ConfigFieldStatus,
} from './types'

export { default as AdminPagination } from './components/AdminPagination.vue'
export { default as AdminModal } from './components/AdminModal.vue'
export { default as ConfirmDialog } from './components/ConfirmDialog.vue'
export { default as ToastContainer } from './components/ToastContainer.vue'
export { default as ConfigField } from './components/ConfigField.vue'
export { default as AdminShell } from './components/AdminShell.vue'
export { default as AdminLoginShell } from './components/AdminLoginShell.vue'
export { default as AdminMetadataDetail } from './components/AdminMetadataDetail.vue'
export type { AdminShellMenuItem } from './components/AdminShell.vue'
export type { AdminLogEntry } from './components/AdminMetadataDetail.vue'
