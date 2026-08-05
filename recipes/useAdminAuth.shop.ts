/**
 * RECIPE — shop 简易 Bearer 会话（单个 localStorage key + 8 小时 TTL）。
 * 复制到 `src/composables/useAdminAuth.ts`，必要时调整 TOKEN_KEY。
 *
 * 抽奖多租户 / 仿冒登录：保留产品胶水代码；仅复用工具包中的
 * `parseStoredAdminToken` + `DEFAULT_ADMIN_TOKEN_TTL_MS`。
 */
import { createAdminTokenSession } from '@usethink/cf-admin-fe/composables'

const TOKEN_KEY = 'admin_token'

const session = createAdminTokenSession({
  storageKey: TOKEN_KEY,
  ttlMs: 8 * 60 * 60 * 1000,
})

/** 供 setup 之外的 Router 守卫使用 */
export function readAdminToken(): string {
  return session.readToken()
}

export function useAdminAuth() {
  return {
    token: session.token,
    isLoggedIn: session.isLoggedIn,
    setToken: session.setToken,
    clearToken: session.clearToken,
  }
}
