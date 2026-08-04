/**
 * @usethink/cf-admin-fe — Vue 3 admin foundation for CF product family.
 *
 * Import composables from root or `@usethink/cf-admin-fe/composables`.
 * Import components from `@usethink/cf-admin-fe/components`.
 * Import styles: `import '@usethink/cf-admin-fe/styles'`.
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
} from './composables/useClipboard'

export { default as AdminPagination } from './components/AdminPagination.vue'
export { default as AdminModal } from './components/AdminModal.vue'
export { default as ConfirmDialog } from './components/ConfirmDialog.vue'
export { default as ToastContainer } from './components/ToastContainer.vue'
