#!/usr/bin/env node
/**
 * 发版前自检（003 §9.2 中端）：
 * type-check → test → size-report:check，并打印消费方 bump 提示。
 *
 * 用法：
 *   node scripts/pre-release.mjs
 *   npm run pre-release
 *
 * 不负责：改 version、npm publish、推远程、改消费方 package.json。
 * 失败即 exit ≠ 0；全部通过后人工决定是否 bump / publish。
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))

/** @param {string} label @param {string} script */
function runNpmScript(label, script) {
  console.log(`\n[pre-release] ▶ ${label} (npm run ${script})`)
  const r = spawnSync('npm', ['run', script], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (r.status !== 0) {
    console.error(`[pre-release] FAIL: ${label} (exit ${r.status ?? 'null'})`)
    process.exit(r.status ?? 1)
  }
  console.log(`[pre-release] ✓ ${label}`)
}

console.log(`[pre-release] @usethink/cf-admin-fe@${pkg.version}`)
console.log('[pre-release] 门禁：type-check → test → size-report:check')

runNpmScript('type-check', 'type-check')
runNpmScript('test', 'test')

// size-report:check 需要 baseline；缺失则先提示 write
const baseline = resolve(root, 'scripts/size-baseline.json')
if (!existsSync(baseline)) {
  console.error(
    '[pre-release] FAIL: 缺少 scripts/size-baseline.json，请先 npm run size-report:write',
  )
  process.exit(1)
}
runNpmScript('size-report:check', 'size-report:check')

console.log(`
[pre-release] 全部门禁通过。

下一步（人工，本脚本不执行）：
  1. 若有对外行为/导出变更：改 package.json version，更新 README 版本记录与 docs/002 修订表
  2. npm publish（或 npm pack 干跑）— prepack 会 clean + build
  3. 消费方 bump @usethink/cf-admin-fe（发版后 registry 或 monorepo file: 路径）

已知内部消费方（路径相对 monorepo templates/，以各仓 package.json 为准）：
  - cf-shop/frontend     → @usethink/cf-admin-fe
  - cf-lottery/frontend  → @usethink/cf-admin-fe
  - cf-auth/frontend     → @usethink/cf-admin-fe

消费方升级后至少：
  type-check:frontend（或等价）+ frontend build
  详见 docs/002 §10.3

刻意不自动做：git push、改三仓依赖、npm publish。
`)
