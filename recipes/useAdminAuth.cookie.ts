/**
 * RECIPE — cookie 管理员本地标志会话（cf-auth 风格）。
 *
 * 不是 Bearer token。HTTP 会话是 cookie；这里只是给路由守卫用的
 * localStorage 标记。在模块作用域创建一次。
 *
 * PRODUCT：健康探测 /api/admin/health、登录、登出、允许列表 — 永远留在产品侧。
 */
import { createAdminFlagSession } from '@usethink/cf-admin-fe/composables'

export const adminFlagSession = createAdminFlagSession({
  storageKey: 'cf_auth_admin_ok', // PRODUCT：产品方自定义 key
})

export const readAdminFlag = () => adminFlagSession.readFlag()
export const writeAdminFlag = (ok: boolean) => adminFlagSession.writeFlag(ok)

export function useAdminAuth() {
  return {
    isLoggedIn: adminFlagSession.isLoggedIn,
    loggedIn: adminFlagSession.loggedIn,
    markLoggedIn: adminFlagSession.markLoggedIn,
    /** 为仍使用 clearToken 命名的产品 API 保留的别名 */
    clearToken: adminFlagSession.clearSession,
    clearSession: adminFlagSession.clearSession,
    writeFlag: adminFlagSession.writeFlag,
    readFlag: adminFlagSession.readFlag,
  }
}
