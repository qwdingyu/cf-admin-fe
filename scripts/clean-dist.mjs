#!/usr/bin/env node
/**
 * 封包/构建前清空 dist，避免遗留过期声明（如旧包名根 index.d.ts）。
 * dist 在 .gitignore 中；npm pack 通过 files 字段在 prepack 后再打入 tarball。
 */
import { rmSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
if (existsSync(dist)) {
  rmSync(dist, { recursive: true, force: true })
  console.log('[cf-admin-fe] cleaned dist/')
} else {
  console.log('[cf-admin-fe] dist/ already absent')
}
