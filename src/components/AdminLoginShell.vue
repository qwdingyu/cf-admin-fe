<script setup lang="ts">
/**
 * 仅提供管理端登录页的展示性外壳。
 * 认证流程（token / 密码 / OTP / OAuth）由业务产品自行实现。
 */
defineProps<{
  /** #title 插槽为空时的回退标题 */
  title?: string
  /** #subtitle 插槽为空时的回退副标题 */
  subtitle?: string
}>()
</script>

<template>
  <div class="admin-login">
    <div class="login-card">
      <div v-if="$slots.title || $slots.subtitle || title || subtitle" class="login-header">
        <slot name="title">
          <h1 v-if="title" class="login-title">{{ title }}</h1>
        </slot>
        <slot name="subtitle">
          <p v-if="subtitle" class="login-subtitle">{{ subtitle }}</p>
        </slot>
      </div>
      <slot />
      <div v-if="$slots.footer" class="login-footer">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
