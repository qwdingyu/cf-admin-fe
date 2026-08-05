/**
 * RECIPE — 将 `beforeEach` 主体粘贴到产品 `src/router/index.ts`。
 * 抽奖产品：先运行工具包门禁，再运行产品 onboarding / 平台 / 仿冒登录。
 */
import type { Router } from 'vue-router'
import { decideAdminRouteAccess } from '@usethink/cf-admin-fe/utils'
// import { readAdminToken } from '@/composables/useAdminAuth'

export function installAdminRouteGuard(
  router: Router,
  readAdminToken: () => string,
): void {
  router.beforeEach((to) => {
    const adminToken = readAdminToken()
    const decision = decideAdminRouteAccess({
      hasToken: !!adminToken,
      requiresAuth: to.meta.requiresAuth as boolean | undefined,
      requiresGuest: to.meta.requiresGuest as boolean | undefined,
      fullPath: to.fullPath,
    })

    if (decision.type === 'login') {
      return { name: 'AdminLogin', query: { redirect: decision.redirect }, replace: true }
    }
    if (decision.type === 'home') {
      return { name: 'AdminDashboard', replace: true }
    }

    // 产品专属钩子写在这里（抽奖 onboarding、平台角色等）
    return true
  })
}
