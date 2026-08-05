/**
 * 供批量脚手架生成的 CF 管理端应用共用的导航辅助函数。
 *
 * 纯 / 可注入 — 不依赖 Vue Router。产品将决策映射到
 * `router.push` / 命名路由，并注入产品特定的会话清理逻辑。
 */

export type CreateAdminUnauthorizedHandlerOptions = {
  /** 登录路径前缀；默认 `/admin/login` */
  loginPath?: string
  /** 当前地址为空时，编码进 `?redirect=` 的回退路径 */
  defaultRedirectPath?: string
  /** 产品侧清除 token / 完整业务会话 */
  clearSession?: () => void
  /**
   * 覆盖 location（测试用）。默认在可用时使用 `window.location`。
   * 存在 `assign` 时使用它，否则设置 `href`。
   */
  location?: {
    pathname: string
    search: string
    hash: string
    assign?: (url: string) => void
    href?: string
  }
}

/**
 * 构建 shop + lottery 使用的标准 401 副作用：
 * 清除会话 → 带 `redirect` 查询参数硬跳转到登录页 → 已在登录页则跳过。
 */
export function createAdminUnauthorizedHandler(
  options: CreateAdminUnauthorizedHandlerOptions = {},
): () => void {
  const loginPath = options.loginPath ?? '/admin/login'
  const defaultRedirectPath = options.defaultRedirectPath ?? '/admin'

  return function handleUnauthorized(): void {
    try {
      options.clearSession?.()
    } catch {
      /* 隐私模式 / 存储失败 — 仍尝试跳转 */
    }

    const loc =
      options.location ??
      (typeof window !== 'undefined'
        ? {
            pathname: window.location.pathname,
            search: window.location.search,
            hash: window.location.hash,
            assign: (url: string) => window.location.assign(url),
          }
        : null)

    if (!loc) return

    try {
      if (loc.pathname === loginPath || loc.pathname.startsWith(`${loginPath}/`)) {
        return
      }
      const current = `${loc.pathname}${loc.search}${loc.hash}`
      const target = `${loginPath}?redirect=${encodeURIComponent(current || defaultRedirectPath)}`
      if (typeof loc.assign === 'function') {
        loc.assign(target)
      } else if (loc.href !== undefined) {
        loc.href = target
      }
    } catch {
      /* 忽略导航失败；调用方仍会抛出 AdminRequestError */
    }
  }
}

export type AdminRouteAuthDecision =
  | { type: 'allow' }
  | { type: 'login'; redirect: string }
  | { type: 'home' }

export type DecideAdminRouteAccessOptions = {
  hasToken: boolean
  requiresAuth?: boolean
  requiresGuest?: boolean
  /** 登录跳转查询参数使用的当前完整路径（如 `to.fullPath`） */
  fullPath: string
}

/**
 * shop-simple 和 lottery 共用的核心 Bearer 管理员路由守卫（在
 * 产品专属的引导 / 平台 / 模拟身份规则之前执行）。
 */
export function decideAdminRouteAccess(
  options: DecideAdminRouteAccessOptions,
): AdminRouteAuthDecision {
  if (options.requiresAuth && !options.hasToken) {
    return { type: 'login', redirect: options.fullPath }
  }
  if (options.requiresGuest && options.hasToken) {
    return { type: 'home' }
  }
  return { type: 'allow' }
}

export type ResolveAdminLoginRedirectOptions = {
  /** 登录后的默认落地页；默认 `/admin` */
  defaultPath?: string
  /**
   * 仅允许此前缀下的跳转（开放重定向防护）。
   * 默认 `/admin`。平台应用可传入 `/platform` 或自定义校验器。
   */
  allowPrefix?: string
  /** 额外的白名单谓词（如 lottery 平台路径） */
  isAllowed?: (path: string) => boolean
}

/**
 * 从 `route.query.redirect` 解析登录后跳转目标。
 * 拒绝协议相对路径和前缀之外的路径。
 */
export function resolveAdminLoginRedirect(
  redirectQuery: unknown,
  options: ResolveAdminLoginRedirectOptions = {},
): string {
  const defaultPath = options.defaultPath ?? '/admin'
  const allowPrefix = options.allowPrefix ?? '/admin'

  if (typeof redirectQuery !== 'string' || !redirectQuery) return defaultPath
  if (redirectQuery.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(redirectQuery)) {
    return defaultPath
  }
  if (options.isAllowed) {
    return options.isAllowed(redirectQuery) ? redirectQuery : defaultPath
  }
  if (redirectQuery === allowPrefix || redirectQuery.startsWith(`${allowPrefix}/`) || redirectQuery.startsWith(`${allowPrefix}?`)) {
    return redirectQuery
  }
  return defaultPath
}
