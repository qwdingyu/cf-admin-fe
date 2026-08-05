<template>
  <!--
    RECIPE — 产品 AdminLayout 外壳。
    将 menuItems + brand 替换为产品的 i18n / 配置。
    可选插槽：#nav-extra（平台链接）、#banner（仿冒登录）、#header-actions（语言）。
  -->
  <AdminShell
    :brand="brand"
    :menu-items="shellMenuItems"
    :current-name="currentName ?? null"
    :page-title="pageTitle"
    :user-name="t('adminLayout.admin')"
    @logout="handleLogout"
    @navigate="onNavClick"
  >
    <template #header-actions>
      <!-- 产品：语言选择、环境徽标等 -->
      <slot name="header-actions" />
    </template>

    <RouterView v-slot="{ Component }">
      <transition name="admin-fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </RouterView>
  </AdminShell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { AdminShell, type AdminShellMenuItem } from '@usethink/cf-admin-fe/components'
import { useAdminAuth } from '@/composables/useAdminAuth'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { clearToken } = useAdminAuth()
const { showToast } = useToast()

/** PRODUCT: 品牌标题 */
const brand = computed(() => t('adminLayout.title'))

/** PRODUCT: 替换为真实菜单 */
const menuItems = computed(() => [
  { name: 'AdminDashboard', to: '/admin', label: t('adminLayout.title'), icon: '📊' },
  // { name: 'AdminOrders', to: '/admin/orders', label: '…', icon: '📋' },
])

const shellMenuItems = computed<AdminShellMenuItem[]>(() => menuItems.value)

const currentName = computed(() => route.name as string | undefined)

const pageTitle = computed(() => {
  const item = menuItems.value.find((m) => m.name === currentName.value)
  return item?.label || t('adminLayout.title')
})

function onNavClick(to: string) {
  if (route.fullPath === to) return
  router.push(to)
}

function handleLogout() {
  clearToken()
  showToast(t('adminLayout.loggedOut'), 'success')
  router.replace('/admin/login')
}
</script>
