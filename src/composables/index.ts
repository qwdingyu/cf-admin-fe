export {
  useTablePagination,
  type UseTablePaginationOptions,
  type UseTablePaginationReturn,
} from './useTablePagination'

export {
  useTableSelection,
  type UseTableSelectionOptions,
} from './useTableSelection'

export {
  useConfirmDialog,
  type ConfirmOptionDef,
  type ConfirmAskOptions,
  type ConfirmResult,
} from './useConfirmDialog'

export {
  useToast,
  MAX_TOASTS,
  type ToastType,
  type ToastItem,
} from './useToast'

export {
  useAdminBatchOperation,
  type AdminBatchOperationResult,
} from './useAdminBatchOperation'

export {
  writeClipboardText,
  copyText,
  copyWithToast,
  type CopyWithToastOptions,
} from './useClipboard'

export {
  createAdminTokenSession,
  useAdminTokenSession,
  parseStoredAdminToken,
  readAdminTokenFromStorage,
  DEFAULT_ADMIN_TOKEN_TTL_MS,
  type StoredAdminToken,
  type CreateAdminTokenSessionOptions,
  type AdminTokenSession,
} from './createAdminTokenSession'

export {
  createAdminFlagSession,
  readAdminFlagFromStorage,
  writeAdminFlagToStorage,
  DEFAULT_ADMIN_FLAG_TRUTHY,
  type CreateAdminFlagSessionOptions,
  type AdminFlagSession,
} from './createAdminFlagSession'

export {
  createAdminRequest,
  createAdminRequestRaw,
  AdminRequestError,
  type CreateAdminRequestOptions,
  type AdminRequestCallOptions,
  type AdminRequestFn,
  type AdminRequestRawFn,
  type AdminRequestResultMode,
} from './createAdminRequest'

export {
  useAdminSidebar,
  type UseAdminSidebarOptions,
  type UseAdminSidebarReturn,
} from './useAdminSidebar'

export {
  useAdminListLoader,
  type UseAdminListLoaderOptions,
  type UseAdminListLoaderReturn,
  type AdminListLoadContext,
  type AdminListRunLoadOptions,
} from './useAdminListLoader'

export {
  useNow,
} from './useNow'
