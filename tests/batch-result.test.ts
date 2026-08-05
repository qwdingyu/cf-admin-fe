import { describe, expect, it } from 'vitest'
import {
  buildBatchToast,
  formatBatchCountsMessage,
  formatDefaultBatchMixedMessage,
  hasBatchFailures,
  resolveBatchToastType,
} from '../src/utils/batch-result'

describe('批量结果辅助函数', () => {
  it('检测失败和 toast 类型', () => {
    expect(hasBatchFailures({ success: 2, failed: 0 })).toBe(false)
    expect(hasBatchFailures({ success: 1, failed: 1 })).toBe(true)
    expect(resolveBatchToastType({ success: 3, failed: 0 })).toBe('success')
    expect(resolveBatchToastType({ success: 0, failed: 2 })).toBe('error')
  })

  it('格式化占位符（含 {count}）', () => {
    expect(
      formatBatchCountsMessage('ok {success} bad {failed} n={count}', {
        success: 4,
        failed: 1,
      }),
    ).toBe('ok 4 bad 1 n=4')
  })

  it('buildBatchToast 选择混合/成功模板', () => {
    expect(
      buildBatchToast(
        { success: 2, failed: 1 },
        {
          mixed: '完成：成功 {success}，失败 {failed}',
          success: '已处理 {count} 条',
        },
      ),
    ).toEqual({
      message: '完成：成功 2，失败 1',
      type: 'error',
    })

    expect(
      buildBatchToast(
        { success: 5, failed: 0 },
        {
          mixed: '完成：成功 {success}，失败 {failed}',
          success: '已移除 {count} 条',
        },
      ),
    ).toEqual({
      message: '已移除 5 条',
      type: 'success',
    })
  })

  it('formatDefaultBatchMixedMessage 支持前缀', () => {
    expect(formatDefaultBatchMixedMessage({ success: 1, failed: 2 })).toBe(
      '完成：成功 1，失败 2',
    )
    expect(
      formatDefaultBatchMixedMessage({ success: 3, failed: 1 }, '封禁完成'),
    ).toBe('封禁完成：成功 3，失败 1')
  })
})
