/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

declare module '*.css' {
  const css: string
  export default css
}

/**
 * 宿主应用（shop / lottery / auth）注入 vue-i18n；套件组件会调用 `$t('pagination.*')` 等。
 * 在两个入口都声明，便于 vue-tsc 消费方共用同一处类型增强。
 */
declare module 'vue' {
  interface ComponentCustomProperties {
    $t: (key: string, params?: Record<string, unknown>) => string
  }
}

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $t: (key: string, params?: Record<string, unknown>) => string
  }
}

export {}
