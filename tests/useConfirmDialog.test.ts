import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { useConfirmDialog } from '@usethink/cf-admin-fe'

describe('useConfirmDialog（kit 导出）', () => {
  it('对话框关闭时解析为 false', async () => {
    const dialog = useConfirmDialog()
    const pending = dialog.askConfirm('delete item')
    await nextTick()

    dialog.confirmVisible.value = false
    await nextTick()

    await expect(pending).resolves.toBe(false)
  })

  it('仅通过确认回调解析为 true', async () => {
    const dialog = useConfirmDialog()
    const pending = dialog.askConfirm('delete item')

    dialog.onConfirm()
    dialog.confirmVisible.value = false

    await expect(pending).resolves.toBe(true)
  })

  it('打开新确认前取消旧的待处理确认', async () => {
    const dialog = useConfirmDialog()
    const first = dialog.askConfirm('first')
    const second = dialog.askConfirm('second')

    await expect(first).resolves.toBe(false)
    dialog.onConfirm()
    await expect(second).resolves.toBe(true)
  })

  it('确认时返回选项勾选值，默认未勾选', async () => {
    const dialog = useConfirmDialog()
    const pending = dialog.askConfirmWithOptions('force delete?', {
      options: [
        { key: 'force', label: '全部删除' },
        { key: 'unlinkRefs', label: '解绑引用' },
      ],
    })
    await nextTick()

    expect(dialog.confirmOptionValues.value).toEqual({ force: false, unlinkRefs: false })
    dialog.setConfirmOption('force', true)
    dialog.setConfirmOption('unlinkRefs', true)
    dialog.onConfirm()

    await expect(pending).resolves.toEqual({
      confirmed: true,
      options: { force: true, unlinkRefs: true },
    })
  })

  it('每次打开对话框时重置选项值', async () => {
    const dialog = useConfirmDialog()
    const first = dialog.askConfirmWithOptions('first', {
      options: [{ key: 'force', label: '全部删除', defaultChecked: false }],
    })
    await nextTick()
    dialog.setConfirmOption('force', true)
    dialog.confirmVisible.value = false
    await nextTick()
    await expect(first).resolves.toMatchObject({ confirmed: false })

    const second = dialog.askConfirmWithOptions('second', {
      options: [{ key: 'force', label: '全部删除' }],
    })
    await nextTick()
    expect(dialog.confirmOptionValues.value.force).toBe(false)
    dialog.onConfirm()
    await expect(second).resolves.toEqual({
      confirmed: true,
      options: { force: false },
    })
  })

  it('requirePhrase 在对话框打开/关闭时设置与清除', async () => {
    const dialog = useConfirmDialog()

    // 打开带 requirePhrase 的弹窗
    const pending = dialog.askConfirmWithOptions('dangerous delete', {
      requirePhrase: 'DELETE',
    })
    await nextTick()
    expect(dialog.confirmRequirePhrase.value).toBe('DELETE')

    // 关闭后清除
    dialog.confirmVisible.value = false
    await nextTick()
    expect(dialog.confirmRequirePhrase.value).toBeNull()
    await expect(pending).resolves.toMatchObject({ confirmed: false })

    // 打开不带 requirePhrase 的弹窗
    const pending2 = dialog.askConfirm('normal delete')
    await nextTick()
    expect(dialog.confirmRequirePhrase.value).toBeNull()
    dialog.onConfirm()
    await expect(pending2).resolves.toBe(true)
  })

  it('askConfirm 通过第二个参数 options 接受 requirePhrase（cf-auth 硬删除风格）', async () => {
    const dialog = useConfirmDialog()
    const pending = dialog.askConfirm('hard delete?', { requirePhrase: 'DELETE' })
    await nextTick()
    expect(dialog.confirmRequirePhrase.value).toBe('DELETE')
    dialog.onConfirm()
    await expect(pending).resolves.toBe(true)
  })
})
