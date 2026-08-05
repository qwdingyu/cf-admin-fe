# Recipes — 复制到新的 CF 管理后台前端

这些文件是**起点模板**，不是运行时导入。将它们复制（或重新导出）到你的产品 `src/` 目录下，然后补齐产品专属部分（菜单、领域 API 方法、登录 UI）。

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
| 10 | 列表页 | `useAdminListLoader` + `useTablePagination` + 领域 fetch |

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
// list loader
onError: (err) => toErrorMessage(err, t('…loadFailed'))

// server batch response { success, failed }
const toast = buildBatchToast(res, {
  mixed: '完成：成功 {success}，失败 {failed}',
  success: '已处理 {count} 条',
})
showToast(toast.message, toast.type)

// or keep vue-i18n strings and only reuse tone:
showToast(t('…', counts), resolveBatchToastType(counts))

// multi-select cap before POST
const limitCheck = checkAdminBatchLimit(ids, { unit: '人' }) // default 20
if (!limitCheck.ok) {
  showToast(limitCheck.message, 'error')
  return
}
```

不要将领域成功文案或硬删除策略用语放入工具包 — 只放纯形状（pure shape）。
