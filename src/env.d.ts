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
 * Host apps (shop/lottery/auth) inject vue-i18n; kit components call `$t('pagination.*')` etc.
 * Declared on both entry points so vue-tsc consumers share one augmentation path.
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
