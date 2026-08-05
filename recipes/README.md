# Recipes — 复制到新的 CF 管理后台前端

这些文件是**起点模板**，不是运行时导入。将它们复制（或重新导出）到你的产品 `src/` 目录下，然后补齐产品专属部分（菜单、领域 API 方法、登录 UI）。

**完整用法、注意事项、能力榨干清单：** 见 [`docs/002_cf-admin-fe使用说明书与注意事项.md`](../docs/002_cf-admin-fe使用说明书与注意事项.md)。  
**套件下一步该做什么 / 明确不做：** 见 [`docs/003_cf-admin-fe极致化方案与取舍_2026-08-05.md`](../docs/003_cf-admin-fe极致化方案与取舍_2026-08-05.md)（路线图，非本 recipes 步骤替代）。

## 最小可跑通（核对清单，非脚手架）

目标：**壳 + 会话 + 请求 + 一页列表** 能 type-check / 手工点通。  
**不是** `create-cf-admin`，**不是**可运行 monorepo example（003 仍冻结脚手架；有余力再加 `examples/minimal`）。

| # | 必做 | 验收 |
|---|------|------|
| M1 | 安装 `@usethink/cf-admin-fe` + peer `vue`（可选 `vue-i18n`） | `package.json` 有依赖 |
| M2 | `import '@usethink/cf-admin-fe/styles'`（或 tokens + primitives） | 管理端有基础 token / 表格样式 |
| M3 | 根布局挂载 **一次** `ToastContainer` | 任意页 `showToast` 可见 |
| M4 | 选 **一种** 会话：Bearer → `useAdminAuth.shop` + `useAdminRequest`；Cookie → `.cookie` 两件套 | 登录后请求带 token 或 `credentials: 'include'` |
| M5 | `mergeAdminKitMessages`（见 `i18n-merge.snippet.ts`） | 无 vue-i18n 时组件仍靠 tKit fallback；有 i18n 时壳文案不露 key |
| M6 | `AdminLayout.vue` + 产品菜单 + `decideAdminRouteAccess` | 未登录进 admin → 登录页；登录后进壳 |
| M7 | 登录页：`AdminLoginShell` + 产品表单 + `resolveAdminLoginRedirect` | `?redirect=` 回跳安全 |
| M8 | **一页**列表：`list-page.snippet.ts` 骨架；**先**确认 string query vs number body | string → `buildAdminOffsetParams`；number → `offset.value`（或等价手写） |
| M9 | 产品 `vue-tsc` / type-check | 无类型红 |

可选（第二页再加）：`useTableSelection` + `checkAdminBatchLimit`（**limit 对齐后端 max**）、`copyWithToast`、`ConfigField`、`AdminMetadataDetail`（**新**审计详情优先）。

完整逐步说明仍以 [`docs/002`](../docs/002_cf-admin-fe使用说明书与注意事项.md) 为准；上表只防「漏一步导致假接入」。

## 推荐复制顺序

| 步骤 | Recipe | 产品路径（示例） |
|---|---|---|
| 1 | `reexports/` | `src/composables/*`、`src/components/*`、`src/lib/*` |
| 2a | **Bearer：** `useAdminAuth.shop.ts` | `src/composables/useAdminAuth.ts` |
| 2b | **Cookie：** `useAdminAuth.cookie.ts` | 同上 — 使用 `createAdminFlagSession` |
| 3a | **Bearer：** `useAdminRequest.ts` | `src/composables/useAdminRequest.ts`（或 `api/admin.ts`） |
| 3b | **Cookie：** `useAdminRequest.cookie.ts` | `credentials: 'include'` + `onSuccess` 标志修复 |
| 4 | `AdminLayout.vue` | `src/views/AdminLayout.vue` |
| 5 | `router-guard.snippet.ts` | 粘贴到 `src/router/index.ts`（Bearer 用 `hasToken`；cookie 产品可在**产品内**添加健康探测） |
| 6 | `i18n-merge.snippet.ts` | 粘贴到 `src/i18n/index.ts` |
| 7 | 样式 | `import '@usethink/cf-admin-fe/styles'` **或** `@import` 基础样式（+ 登录 CSS） |
| 8 | 应用外壳 | 在应用根节点挂载一次 `ToastContainer` |
| 9 | 登录 | 用 `AdminLoginShell` 包裹**产品**表单；用 `resolveAdminLoginRedirect` 处理 `?redirect=` |
| 10 | 列表页 | 见 `list-page.snippet.ts`：`useAdminListLoader` + 分页/多选 + `toErrorMessage` / `copyWithToast`；**先确认**后端是 string query 还是 number body offset（number 推荐 `offset.value`） |

### 两种一等会话模型

| 模型 | 工具包工厂 | 请求 | 实际参考 |
|---|---|---|---|
| Bearer JWT | `createAdminTokenSession` | `getToken` + 可选 Bearer | **cf-shop**、**cf-lottery** |
| Cookie + 本地标志 | `createAdminFlagSession` | `credentials: 'include'`，可选 `onSuccess` 修复 | **cf-auth** |

Cookie 产品**不应**被强制套用 token TTL / 密码表单。它们的特性（OAuth、健康探测、登出 cookie）留在产品侧；工具包只提供标志存储 + 请求工厂 + 外壳 UI。

## 不要放入工具包 / 不要按领域复制

- 领域页面（`views/admin/*` 业务 CRUD）
- 领域 API 方法目录
- 抽奖仿冒登录 / 平台角色（产品 L3）
- Better Auth / OAuth / PKCE **流程**和允许列表策略（产品）
- 多币种 / 订单状态映射
- 通用组件（日期选择器、级联选择、树、富文本）— 产品自选轻量库
- 一次性产品辅助函数“以防将来共享”

## 导入风格

产品重新导出时优先使用**子路径**导入，这样 Vitest/node 不会解析根 SFC barrel 文件：

```ts
from '@usethink/cf-admin-fe/composables'
from '@usethink/cf-admin-fe/utils'
from '@usethink/cf-admin-fe/components/ConfigField.vue'
from '@usethink/cf-admin-fe/i18n'
```

## 错误 / 批量纯辅助函数（0.2.6+）

```ts
import {
  toErrorMessage,
  buildBatchToast,
  resolveBatchToastType,
  checkAdminBatchLimit,
} from '@usethink/cf-admin-fe/utils'

// catch
showToast(toErrorMessage(e), 'error')
// 列表 loader
onError: (err) => toErrorMessage(err, t('…loadFailed'))

// 服务端批量响应 { success, failed }
const toast = buildBatchToast(res, {
  mixed: '完成：成功 {success}，失败 {failed}',
  success: '已处理 {count} 条',
})
showToast(toast.message, toast.type)

// 或保留 vue-i18n 文案，只复用成功/失败色调：
showToast(t('…', counts), resolveBatchToastType(counts))

// POST 前多选上限
// 默认 20 = auth / docs 风格；后端若 z.array.max(200) 必须传 limit: 200
const limitCheck = checkAdminBatchLimit(ids, { unit: '人' })
// shop 示例：checkAdminBatchLimit(ids, { limit: 200, unit: '单' })
if (!limitCheck.ok) {
  showToast(limitCheck.message, 'error')
  return
}
```

不要把业务成功文案或硬删除策略用语放进套件——只放纯形状。  
**`limit` 必须与后端单次批量 max 一致**，默认 20 不是「所有 CF 产品的真理」。

## 列表 limit / offset（string vs number）

| 形态 | 工具 | 参考产品 |
|---|---|---|
| `URLSearchParams` / query：`limit`、`offset` 为 **字符串** | `buildAdminOffsetParams(page, limit)` 或 `applyAdminOffsetParams` | cf-lottery 平台审计、租户、webhook、兑换码 |
| 类型化 filter / body：`limit`、`offset` 为 **数字** | **`offset.value`**（`useTablePagination`）或等价手写 `(page - 1) * limit`；**不要**套 string helper；**不**抽 number helper（001 R5） | cf-auth 多用 `offset`；cf-shop 余额/充值/代金券等多手写；lottery 抽奖列表 1 处手写 |
| Cursor | 产品自管 | shop 部分订单/日志 |

`buildAdminOffsetParams` 的返回值是 `{ limit: string; offset: string }`，塞进需要 `number` 的 TypeScript filter 会类型错误或静默把数字变成字符串——属于误用，不是「再抽一个兼容层就能糊弄过去」。

完整对照与升级清单：`docs/002` **§5.8**。

## 复制 + toast（0.2.6+）

```ts
import { copyWithToast } from '@usethink/cf-admin-fe/composables'
// 或产品 reexport：@/composables/useClipboard

const ok = await copyWithToast(text, {
  successMessage: t('…copySuccess'),
  errorMessage: t('…copyFailed'),
})
if (ok) {
  // 可选：关弹层、清选中
}
```

- **`copyWithToast`**：剪贴板 + 全局 toast（管理端列表/详情主路径）
- **`copyText(text, event)`**：按钮内 ✅/❌（前台交付明细等，不抢 toast）
- **`writeClipboardText`**：仅写入，由调用方自管反馈（例如创建成功后静默复制链接）

## 列表页骨架

见 [`list-page.snippet.ts`](./list-page.snippet.ts)（含形态 A/B 注释与 batch `limit` 提示）。

## 审计元数据

- 纯函数：`formatMetadata`（旧页、自研详情 markup 足够时只用这个）
- 组件：`AdminMetadataDetail` — **新审计详情页优先**；已有产品详情 DOM 的旧页 **不必** 为对齐而全量迁移（见 docs/001 R4 尾巴、docs/002 步骤 11）
