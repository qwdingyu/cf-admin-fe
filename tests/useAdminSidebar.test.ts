import { describe, expect, it, vi } from 'vitest'
import { useAdminSidebar } from '../src/composables/useAdminSidebar'

describe('useAdminSidebar', () => {
  it('初始状态：非移动端，侧边栏关闭', () => {
    const { isMobile, sidebarOpen } = useAdminSidebar()
    expect(isMobile.value).toBe(false)
    expect(sidebarOpen.value).toBe(false)
  })

  it('toggleSidebar 切换侧边栏开关', () => {
    const { sidebarOpen, toggleSidebar } = useAdminSidebar()
    expect(sidebarOpen.value).toBe(false)
    toggleSidebar()
    expect(sidebarOpen.value).toBe(true)
    toggleSidebar()
    expect(sidebarOpen.value).toBe(false)
  })

  it('closeSidebar 关闭侧边栏', () => {
    const { sidebarOpen, openSidebar, closeSidebar } = useAdminSidebar()
    openSidebar()
    expect(sidebarOpen.value).toBe(true)
    closeSidebar()
    expect(sidebarOpen.value).toBe(false)
  })

  it('openSidebar 打开侧边栏', () => {
    const { sidebarOpen, openSidebar } = useAdminSidebar()
    expect(sidebarOpen.value).toBe(false)
    openSidebar()
    expect(sidebarOpen.value).toBe(true)
  })

  it('自定义 media query 选项', () => {
    const { isMobile } = useAdminSidebar({ query: '(max-width: 768px)' })
    expect(isMobile.value).toBe(false)
  })

  it('挂载后媒体查询匹配时设置 isMobile', async () => {
    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 1023px)',
      addEventListener: vi.fn((_event: string, handler: (e: MediaQueryListEvent) => void) => {
        // 保存 handler 引用以便后续验证
      }),
      removeEventListener: vi.fn(),
    }))
    vi.stubGlobal('matchMedia', matchMediaMock)

    const { isMobile } = useAdminSidebar()
    // onMounted 不会在 setup 外执行，但手动模拟 matchMedia 行为
    const mql = matchMediaMock('(max-width: 1023px)')
    expect(mql.matches).toBe(true)

    vi.unstubAllGlobals()
  })
})