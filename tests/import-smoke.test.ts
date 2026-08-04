import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  useTablePagination,
  useTableSelection,
  useConfirmDialog,
  useToast,
  useAdminBatchOperation,
  MAX_TOASTS,
  AdminPagination,
  AdminModal,
  ConfirmDialog,
  ToastContainer,
} from '@usethink/cf-admin-fe'
import { ref } from 'vue'

describe('import smoke (shipped entry)', () => {
  it('runs composables from package entry', () => {
    const p = useTablePagination({ initialLimit: 10 })
    p.setTotal(25)
    expect(p.totalPages.value).toBe(3)

    const rows = ref([{ id: 'a' }, { id: 'b' }])
    const selection = useTableSelection(rows, (r) => r.id)
    selection.toggleAllVisible(true)
    expect(selection.selectedIds.value).toEqual(['a', 'b'])

    const dialog = useConfirmDialog()
    expect(typeof dialog.askConfirm).toBe('function')

    const { showToast, toasts } = useToast()
    toasts.value = []
    showToast('kit-ok', 'success', 5000)
    expect(toasts.value).toHaveLength(1)
    expect(MAX_TOASTS).toBe(5)

    expect(typeof useAdminBatchOperation().runSequential).toBe('function')
  })

  it('exposes components and CSS entry', () => {
    expect(AdminPagination).toBeTruthy()
    expect(AdminModal).toBeTruthy()
    expect(ConfirmDialog).toBeTruthy()
    expect(ToastContainer).toBeTruthy()
    const css = readFileSync(resolve(__dirname, '../src/styles/index.css'), 'utf8')
    expect(css).toMatch(/tokens\.css/)
    expect(css).toMatch(/admin-primitives\.css/)
  })
})
