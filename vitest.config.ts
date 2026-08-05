import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@usethink/cf-admin-fe': resolve(__dirname, 'src/index.ts'),
    },
  },
  test: {
    // 统一 happy-dom：纯 utils 测在 DOM 环境同样可跑；SFC 契约测需要 DOM
    environment: 'happy-dom',
    include: ['tests/**/*.test.ts'],
  },
})
