import { nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { useTableSelection } from '@usethink/cf-admin-fe'

interface Row {
  id: string
  locked?: boolean
}

describe('useTableSelection（kit 导出）', () => {
  it('全选可见页时只选中可选择的行', () => {
    const rows = ref<Row[]>([
      { id: 'a' },
      { id: 'b', locked: true },
      { id: 'c' },
    ])
    const selection = useTableSelection(rows, (row) => row.id, {
      isSelectable: (row) => !row.locked,
    })

    selection.toggleAllVisible(true)

    expect(selection.selectedIds.value).toEqual(['a', 'c'])
    expect(selection.selectableCount.value).toBe(2)
    expect(selection.allVisibleSelected.value).toBe(true)
  })

  it('支持 shift 范围选择与取消选择', () => {
    const rows = ref<Row[]>(['a', 'b', 'c', 'd'].map((id) => ({ id })))
    const selection = useTableSelection(rows, (row) => row.id)

    selection.setSelected('a', true)
    selection.setSelected('c', true, true)
    expect(selection.selectedIds.value).toEqual(['a', 'b', 'c'])

    selection.setSelected('a', false, true)
    expect(selection.selectedIds.value).toEqual([])
  })

  it('当行离开当前视图时丢弃选择与范围锚点', async () => {
    const rows = ref<Row[]>([{ id: 'a' }, { id: 'b' }])
    const selection = useTableSelection(rows, (row) => row.id)
    selection.setSelected('a', true)

    rows.value = [{ id: 'c' }, { id: 'd' }]
    await nextTick()
    selection.setSelected('d', true, true)

    expect(selection.selectedIds.value).toEqual(['d'])
    expect(selection.partiallySelected.value).toBe(true)
  })
})
