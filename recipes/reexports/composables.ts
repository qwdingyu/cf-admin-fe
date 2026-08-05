/**
 * 将每个导出复制到各自的产品轻量文件中，使现有的
 * `@/composables/useX` 导入无需大规模改写视图即可继续工作。
 *
 * 示例：`src/composables/useTablePagination.ts`
 *   export { useTablePagination, type UseTablePaginationOptions, type UseTablePaginationReturn } from '@usethink/cf-admin-fe/composables'
 */

export {
  useTablePagination,
  type UseTablePaginationOptions,
  type UseTablePaginationReturn,
  useTableSelection,
  type UseTableSelectionOptions,
  useConfirmDialog,
  type ConfirmOptionDef,
  type ConfirmAskOptions,
  type ConfirmResult,
  useToast,
  MAX_TOASTS,
  type ToastType,
  type ToastItem,
  useAdminBatchOperation,
  type AdminBatchOperationResult,
  writeClipboardText,
  copyText,
  copyWithToast,
  type CopyWithToastOptions,
} from '@usethink/cf-admin-fe/composables'
