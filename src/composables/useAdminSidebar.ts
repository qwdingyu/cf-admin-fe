/**
 * 响应式后台侧边栏状态（1024px 以下显示汉堡菜单）。
 * 布局骨架由产品方维护；这里只负责媒体查询与打开状态。
 */
import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export type UseAdminSidebarOptions = {
  /** matchMedia 查询条件；默认 `(max-width: 1023px)` */
  query?: string
}

export type UseAdminSidebarReturn = {
  isMobile: Ref<boolean>
  sidebarOpen: Ref<boolean>
  toggleSidebar: () => void
  closeSidebar: () => void
  openSidebar: () => void
}

export function useAdminSidebar(
  options: UseAdminSidebarOptions = {},
): UseAdminSidebarReturn {
  const query = options.query ?? '(max-width: 1023px)'
  const isMobile = ref(false)
  const sidebarOpen = ref(false)

  let mql: MediaQueryList | null = null

  function onMqChange(e: MediaQueryListEvent | MediaQueryList) {
    isMobile.value = e.matches
    if (!e.matches) {
      // 桌面端：强制关闭遮罩模式，保证固定侧边栏的 CSS 保持干净
      sidebarOpen.value = false
    }
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  function closeSidebar() {
    sidebarOpen.value = false
  }

  function openSidebar() {
    sidebarOpen.value = true
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    mql = window.matchMedia(query)
    onMqChange(mql)
    mql.addEventListener('change', onMqChange)
  })

  onUnmounted(() => {
    mql?.removeEventListener('change', onMqChange)
    mql = null
  })

  return {
    isMobile,
    sidebarOpen,
    toggleSidebar,
    closeSidebar,
    openSidebar,
  }
}
