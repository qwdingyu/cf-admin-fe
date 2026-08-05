/**
 * RECIPE — cookie 会话 adminRequest（cf-auth / Better Auth 风格）。
 *
 * 工具包一等路径（与 Bearer 对称）：
 * - createAdminFlagSession — 本地守卫标志（不是 HTTP cookie）
 * - createAdminRequest({ credentials: 'include', onSuccess 修复, onUnauthorized 清除 })
 *
 * PRODUCT 仍负责：健康探测、登录/登出、OAuth、ADMIN_* 允许列表、领域路径。
 */
import {
  createAdminFlagSession,
  createAdminRequest,
} from '@usethink/cf-admin-fe/composables'
import { createAdminUnauthorizedHandler } from '@usethink/cf-admin-fe/utils'

// PRODUCT: 本地管理员守卫标志的存储 key
export const adminFlagSession = createAdminFlagSession({
  storageKey: 'cf_auth_admin_ok',
})

const handleUnauthorized = createAdminUnauthorizedHandler({
  clearSession: () => adminFlagSession.clearSession(),
  loginPath: '/admin/login',
  defaultRedirectPath: '/admin',
})

export const adminRequest = createAdminRequest({
  credentials: 'include',
  resultMode: 'ok-envelope',
  errorField: 'message',
  onUnauthorized: handleUnauthorized,
  // 任何管理员调用成功后修复缺失的标志（会话 cookie 已有效）
  onSuccess: () => {
    if (!adminFlagSession.readFlag()) adminFlagSession.markLoggedIn()
  },
})
