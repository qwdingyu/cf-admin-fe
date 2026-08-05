/**
 * AdminShell 行为契约（happy-dom）。
 * 测插槽条件 / 用户区开关 / emit，不绑死 class 细节以外的结构契约。
 */
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminShell from '../src/components/AdminShell.vue'

describe('AdminShell', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('默认渲染顶栏用户区与退出；无 #sidebar-footer 时不渲染侧栏底', () => {
    const wrapper = mount(AdminShell, {
      props: {
        brand: 'TestAdmin',
        userName: '管理员',
        userAvatar: '管',
        menuItems: [{ name: 'Home', to: '/admin', label: '总览', icon: '📊' }],
      },
    })

    expect(wrapper.find('.header-user').exists()).toBe(true)
    expect(wrapper.find('.header-user-name').text()).toBe('管理员')
    expect(wrapper.find('.header-logout').exists()).toBe(true)
    expect(wrapper.find('.header-logout').text()).toBe('退出')
    expect(wrapper.find('.sidebar-footer').exists()).toBe(false)
    expect(wrapper.find('.sidebar-brand').text()).toContain('TestAdmin')
  })

  it('显式提供 #sidebar-footer 时才渲染侧栏底', () => {
    const wrapper = mount(AdminShell, {
      slots: {
        'sidebar-footer': '<div class="custom-footer">底栏</div>',
      },
    })
    expect(wrapper.find('.sidebar-footer').exists()).toBe(true)
    expect(wrapper.find('.custom-footer').text()).toBe('底栏')
  })

  it('showUser=false / showLogout=false 时隐藏对应用户区与退出', () => {
    const wrapper = mount(AdminShell, {
      props: { showUser: false, showLogout: false },
    })
    expect(wrapper.find('.header-user').exists()).toBe(false)
    expect(wrapper.find('.header-logout').exists()).toBe(false)
  })

  it('点击菜单项 emit navigate', async () => {
    const wrapper = mount(AdminShell, {
      props: {
        menuItems: [{ name: 'Orders', to: '/admin/orders', label: '订单' }],
      },
    })
    await wrapper.find('.nav-item').trigger('click')
    expect(wrapper.emitted('navigate')?.[0]).toEqual(['/admin/orders'])
  })

  it('点击退出 emit logout', async () => {
    const wrapper = mount(AdminShell)
    await wrapper.find('.header-logout').trigger('click')
    expect(wrapper.emitted('logout')).toBeTruthy()
  })

  it('#header-actions 出现在用户区左侧（同容器内先于 header-user）', () => {
    const wrapper = mount(AdminShell, {
      slots: {
        'header-actions': '<select class="lang-select"><option>中</option></select>',
      },
    })
    const actions = wrapper.find('.admin-header-actions')
    const html = actions.html()
    const langIdx = html.indexOf('lang-select')
    const userIdx = html.indexOf('header-user')
    expect(langIdx).toBeGreaterThan(-1)
    expect(userIdx).toBeGreaterThan(-1)
    expect(langIdx).toBeLessThan(userIdx)
  })

  it('pageTitle 优先作为顶栏标题', () => {
    const wrapper = mount(AdminShell, {
      props: {
        brand: 'Brand',
        pageTitle: '自定义标题',
        menuItems: [{ name: 'X', to: '/x', label: '菜单名' }],
        currentName: 'X',
      },
    })
    expect(wrapper.find('.admin-header-title').text()).toBe('自定义标题')
  })

  it('logoutLabel 覆盖默认退出文案', () => {
    const wrapper = mount(AdminShell, {
      props: { logoutLabel: 'Sign out' },
    })
    expect(wrapper.find('.header-logout').text()).toBe('Sign out')
  })
})
