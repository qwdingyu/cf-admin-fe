/**
 * 管理端列表页标准骨架（recipe / 文档，非运行时模块）。
 *
 * 组合：
 * - useAdminListLoader — loading / loadError / 竞态安全序号
 * - useTablePagination — page / limit / total / offset（分页 state 的 offset 是 number）
 * - useTableSelection — 多选（可选）
 * - buildAdminOffsetParams / applyAdminOffsetParams — **仅 string** limit+offset（URLSearchParams）
 * - toErrorMessage — catch / onError 统一文案
 * - copyWithToast — 复制选中行 / ID / 链接（可选）
 * - checkAdminBatchLimit + buildBatchToast / resolveBatchToastType — 批量（可选）
 *
 * 不要把领域列定义、筛选表单、业务 API 放进套件。
 *
 * ── 分页查询：两种契约，勿混用 ──
 *
 * A) Query string / URLSearchParams（本 snippet 主示例）
 *    buildAdminOffsetParams(page, limit) → { limit: string, offset: string }
 *    参考：cf-lottery 平台审计 / 租户 / webhook / 兑换码
 *
 * B) 类型化 filter / JSON body：limit、offset 为 number
 *    推荐用 useTablePagination 自带 offset（与手写公式等价）：
 *      { limit: limit.value, offset: offset.value }
 *    等价手写：
 *      { limit: limit.value, offset: (page.value - 1) * limit.value }
 *    参考：cf-auth（offset.value）；cf-shop Balance/Recharges/Vouchers（多手写）；lottery 抽奖列表 1 处手写
 *    禁止把 B 强行改成 A 只为「用上 helper」。
 *    number helper：**R5 审计后默认不增 API**（见 docs/001 R5）；1 行公式 / offset 已够。
 *
 * 真实 API 签名（务必与 src/utils/admin-query.ts 一致）：
 *   buildAdminOffsetParams(page: number, limit: number, options?)
 *   applyAdminOffsetParams(params: URLSearchParams, page: number, limit: number, options?)
 *
 * 批量上限：DEFAULT_ADMIN_BATCH_LIMIT = 20（auth 风格）。
 * 后端若为 max(200)，必须 checkAdminBatchLimit(ids, { limit: 200, unit: '…' })。
 * 详见 docs/002 §5.8（cf-shop 接线对照）。
 */

/* eslint-disable @typescript-eslint/no-unused-vars */
import { ref, watch } from 'vue'
import {
  useAdminListLoader,
  useTablePagination,
  useTableSelection,
  copyWithToast,
} from '@usethink/cf-admin-fe/composables'
import {
  toErrorMessage,
  buildAdminOffsetParams,
  applyAdminOffsetParams,
  checkAdminBatchLimit,
  buildBatchToast,
} from '@usethink/cf-admin-fe/utils'

// —— 伪代码：复制到产品 views/admin/XxxView.vue 后接领域 API ——

type Row = { id: string /* … */ }

const items = ref<Row[]>([])
const { page, limit, total, offset, setTotal } = useTablePagination()
const {
  selectedIds,
  clearSelection,
  selectedCount,
} = useTableSelection(items, (row) => row.id)
const { loading, loadError, runLoad } = useAdminListLoader()

// 示例：产品侧 admin 请求（Bearer 或 cookie 由 useAdminRequest recipe 决定）
declare function listDomainItems(
  params: Record<string, string> | { limit: number; offset: number; status?: string },
): Promise<{ items: Row[]; total: number }>
declare function batchDisable(ids: string[]): Promise<{ success: number; failed: number }>
declare function showToast(message: string, type?: 'success' | 'error' | 'info'): void
declare function t(key: string, params?: Record<string, unknown>): string

async function loadData() {
  await runLoad(
    async (ctx) => {
      // ── 形态 A：string query（本示例主路径）──
      // 位置参数：page（1-based）、limit（每页条数）→ 字符串 limit/offset
      const params = buildAdminOffsetParams(page.value, limit.value)
      // 若已有 URLSearchParams（含业务筛选），再写入 limit/offset：
      // const qs = new URLSearchParams({ status: filter.status })
      // applyAdminOffsetParams(qs, page.value, limit.value)
      const res = await listDomainItems(params)

      // ── 形态 B：number body / 类型化 filter（勿用 buildAdminOffsetParams）──
      // 推荐：
      // const res = await listDomainItems({
      //   status: filter.status,
      //   limit: limit.value,
      //   offset: offset.value, // === (page - 1) * limit
      // })

      if (ctx.isStale()) return
      items.value = res.items
      setTotal(res.total)
    },
    {
      onError: (err) => toErrorMessage(err, t('adminXxx.loadFailed')),
    },
  )
}

watch([page, limit], () => {
  void loadData()
})

/** 复制选中 ID / 业务字段：成功与失败文案走产品 i18n */
async function copySelected() {
  if (selectedCount.value === 0) return
  const idSet = new Set(selectedIds.value)
  const rows = items.value.filter((r) => idSet.has(r.id))
  await copyWithToast(rows.map((r) => r.id).join('\n'), {
    successMessage: t('adminXxx.copySelectedSuccess', { count: rows.length }),
    errorMessage: t('adminXxx.copySelectedFailed'),
  })
}

async function runBatchDisable() {
  const ids = [...selectedIds.value]
  // 默认 limit=20（auth）。shop 类后端 max(200) 时改为：
  // checkAdminBatchLimit(ids, { limit: 200, unit: t('adminXxx.unit') })
  const limitCheck = checkAdminBatchLimit(ids, { unit: t('adminXxx.unit') })
  if (!limitCheck.ok) {
    showToast(limitCheck.message, 'error')
    return
  }
  try {
    const res = await batchDisable(ids)
    const toast = buildBatchToast(res, {
      mixed: t('adminXxx.batchMixed'), // 模板可含 {success}/{failed}/{count}
      success: t('adminXxx.batchSuccess'),
    })
    showToast(toast.message, toast.type)
    clearSelection()
    await loadData()
  } catch (e) {
    showToast(toErrorMessage(e), 'error')
  }
}

// 形态 B 会用到 offset；形态 A 主路径下保留引用避免 snippet 被 tree-shake 误导
void offset
void applyAdminOffsetParams
void total
void loadError
void loading
