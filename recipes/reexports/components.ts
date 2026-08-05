/**
 * 轻量组件重新导出 — 产品中每个组件一个文件：
 *
 *   src/components/AdminPagination.ts
 *   export { default } from '@usethink/cf-admin-fe/components/AdminPagination.vue'
 *
 * 使用深 `.vue` 路径可避免把整个包根目录拉进 Vitest。
 */

export { default as AdminPagination } from '@usethink/cf-admin-fe/components/AdminPagination.vue'
export { default as AdminModal } from '@usethink/cf-admin-fe/components/AdminModal.vue'
export { default as ConfirmDialog } from '@usethink/cf-admin-fe/components/ConfirmDialog.vue'
export { default as ToastContainer } from '@usethink/cf-admin-fe/components/ToastContainer.vue'
export { default as ConfigField } from '@usethink/cf-admin-fe/components/ConfigField.vue'
export { default as AdminShell } from '@usethink/cf-admin-fe/components/AdminShell.vue'
export { default as AdminLoginShell } from '@usethink/cf-admin-fe/components/AdminLoginShell.vue'
export { default as AdminMetadataDetail } from '@usethink/cf-admin-fe/components/AdminMetadataDetail.vue'
export type { AdminShellMenuItem } from '@usethink/cf-admin-fe/components'
export type { AdminLogEntry } from '@usethink/cf-admin-fe/components'
