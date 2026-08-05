import { describe, expect, it, vi } from 'vitest'
import {
  createAdminUnauthorizedHandler,
  decideAdminRouteAccess,
  resolveAdminLoginRedirect,
} from '../src/utils/admin-navigation'

describe('创建管理员未授权处理器', () => {
  it('清除会话并携带重定向跳转到登录页', () => {
    const clearSession = vi.fn()
    const assign = vi.fn()
    const handle = createAdminUnauthorizedHandler({
      clearSession,
      location: {
        pathname: '/admin/orders',
        search: '?q=1',
        hash: '',
        assign,
      },
    })
    handle()
    expect(clearSession).toHaveBeenCalledTimes(1)
    expect(assign).toHaveBeenCalledWith(
      `/admin/login?redirect=${encodeURIComponent('/admin/orders?q=1')}`,
    )
  })

  it('已在登录页时跳过跳转', () => {
    const assign = vi.fn()
    const handle = createAdminUnauthorizedHandler({
      location: { pathname: '/admin/login', search: '', hash: '', assign },
    })
    handle()
    expect(assign).not.toHaveBeenCalled()
  })
})

describe('决策管理员路由访问', () => {
  it('未认证用户跳转到登录页', () => {
    expect(
      decideAdminRouteAccess({
        hasToken: false,
        requiresAuth: true,
        fullPath: '/admin/x',
      }),
    ).toEqual({ type: 'login', redirect: '/admin/x' })
  })

  it('带 token 的访客跳转到首页', () => {
    expect(
      decideAdminRouteAccess({
        hasToken: true,
        requiresGuest: true,
        fullPath: '/admin/login',
      }),
    ).toEqual({ type: 'home' })
  })

  it('无 meta 限制时放行', () => {
    expect(
      decideAdminRouteAccess({ hasToken: false, fullPath: '/shop' }),
    ).toEqual({ type: 'allow' })
  })
})

describe('解析管理员登录重定向', () => {
  it('接受管理后台内部路径', () => {
    expect(resolveAdminLoginRedirect('/admin/orders')).toBe('/admin/orders')
  })

  it('拒绝开放重定向', () => {
    expect(resolveAdminLoginRedirect('//evil.test')).toBe('/admin')
    expect(resolveAdminLoginRedirect('https://evil.test')).toBe('/admin')
    expect(resolveAdminLoginRedirect('/storefront')).toBe('/admin')
  })

  it('遵循自定义放行谓词', () => {
    expect(
      resolveAdminLoginRedirect('/platform/tenants', {
        isAllowed: (p) => p.startsWith('/platform') || p.startsWith('/admin'),
      }),
    ).toBe('/platform/tenants')
  })
})
