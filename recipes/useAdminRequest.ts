/**
 * RECIPE — 可注入的管理员 fetch（抽奖风格 ok-envelope）。
 *
 * Shop 风格：使用 `resultMode: 'http-ok'`、`errorField: 'error'`，并在领域
 * API 方法中逐次调用传入 `token`（参见 cf-shop `api/admin.ts`）。
 *
 * 复制到 `src/composables/useAdminRequest.ts`。
 */
import {
  createAdminRequest,
  type AdminRequestFn,
} from '@usethink/cf-admin-fe/composables'
import { createAdminUnauthorizedHandler } from '@usethink/cf-admin-fe/utils'
import { readAdminToken, useAdminAuth } from './useAdminAuth'

// 接入产品会话清理 — shop 通常只删除 admin_token；
// 抽奖产品可能调用完整业务会话清空。
function clearProductSession() {
  try {
    useAdminAuth().clearToken()
  } catch {
    /* 忽略 */
  }
}

const handleUnauthorized = createAdminUnauthorizedHandler({
  clearSession: clearProductSession,
  loginPath: '/admin/login',
  defaultRedirectPath: '/admin',
})

export const adminRequest: AdminRequestFn = createAdminRequest({
  getToken: () => readAdminToken(),
  resultMode: 'ok-envelope',
  errorField: 'message',
  onUnauthorized: handleUnauthorized,
})
