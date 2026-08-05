#!/usr/bin/env node
/**
 * 轻量体积/规模报告（003 P0）：
 * - CSS raw / gzip
 * - 按 exports 子树源码文件数与字节
 * - runtime dependencies 门禁（只允许 peer，不允许 dependencies）
 *
 * 用法：
 *   node scripts/size-report.mjs           # 打印报告
 *   node scripts/size-report.mjs --write   # 写入 baseline
 *   node scripts/size-report.mjs --check   # 相对 baseline 超阈则 exit 1
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { resolve, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const baselinePath = resolve(root, 'scripts/size-baseline.json')
const args = new Set(process.argv.slice(2))

const CSS_FILES = [
  'src/styles/tokens.css',
  'src/styles/admin-primitives.css',
  'src/styles/login-primitives.css',
  'src/styles/index.css',
]

const SOURCE_TREES = [
  { id: 'composables', dir: 'src/composables', exts: ['.ts'] },
  { id: 'components', dir: 'src/components', exts: ['.ts', '.vue'] },
  { id: 'utils', dir: 'src/utils', exts: ['.ts'] },
  { id: 'i18n', dir: 'src/i18n', exts: ['.ts'] },
  { id: 'types', dir: 'src/types', exts: ['.ts'] },
  { id: 'styles', dir: 'src/styles', exts: ['.css'] },
]

/** @param {string} dir */
function walkFiles(dir, exts, acc = []) {
  if (!existsSync(dir)) return acc
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) walkFiles(p, exts, acc)
    else if (exts.some((e) => name.endsWith(e))) acc.push(p)
  }
  return acc
}

function fileBytes(rel) {
  const abs = resolve(root, rel)
  const buf = readFileSync(abs)
  return {
    path: rel,
    bytes: buf.byteLength,
    gzip: gzipSync(buf).byteLength,
  }
}

function treeStats(id, dir, exts) {
  const files = walkFiles(resolve(root, dir), exts)
  let bytes = 0
  for (const f of files) bytes += statSync(f).size
  return { id, dir, files: files.length, bytes }
}

const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const runtimeDeps = Object.keys(pkg.dependencies || {})
const peerDeps = Object.keys(pkg.peerDependencies || {})

const css = CSS_FILES.filter((p) => existsSync(resolve(root, p))).map(fileBytes)
const cssTotal = css.reduce(
  (a, c) => ({ bytes: a.bytes + c.bytes, gzip: a.gzip + c.gzip }),
  { bytes: 0, gzip: 0 },
)
const trees = SOURCE_TREES.map((t) => treeStats(t.id, t.dir, t.exts))
const sourceBytes = trees.reduce((s, t) => s + t.bytes, 0)
const sourceFiles = trees.reduce((s, t) => s + t.files, 0)

const report = {
  generatedAt: new Date().toISOString(),
  version: pkg.version,
  css,
  cssTotal,
  trees,
  sourceFiles,
  sourceBytes,
  runtimeDependencies: runtimeDeps,
  peerDependencies: peerDeps,
}

function printReport() {
  console.log(`[size-report] @usethink/cf-admin-fe@${pkg.version}`)
  console.log('— CSS —')
  for (const c of css) {
    console.log(
      `  ${c.path.padEnd(40)} raw=${String(c.bytes).padStart(6)}  gzip=${String(c.gzip).padStart(6)}`,
    )
  }
  console.log(
    `  TOTAL raw=${cssTotal.bytes}  gzip=${cssTotal.gzip}`,
  )
  console.log('— Source trees —')
  for (const t of trees) {
    console.log(
      `  ${t.id.padEnd(14)} files=${String(t.files).padStart(3)}  bytes=${t.bytes}`,
    )
  }
  console.log(`  TOTAL files=${sourceFiles}  bytes=${sourceBytes}`)
  console.log('— Dependencies —')
  console.log(`  peer: ${peerDeps.join(', ') || '(none)'}`)
  console.log(
    `  runtime dependencies: ${runtimeDeps.length === 0 ? '(none ✓)' : runtimeDeps.join(', ')}`,
  )
}

printReport()

if (runtimeDeps.length > 0) {
  console.error(
    `[size-report] FAIL: runtime dependencies 必须为空（仅允许 peerDependencies）。当前: ${runtimeDeps.join(', ')}`,
  )
  process.exit(1)
}

if (args.has('--write')) {
  writeFileSync(baselinePath, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  console.log(`[size-report] wrote ${relative(root, baselinePath)}`)
}

if (args.has('--check')) {
  if (!existsSync(baselinePath)) {
    console.error(`[size-report] FAIL: 无 baseline，请先 npm run size-report:write`)
    process.exit(1)
  }
  const base = JSON.parse(readFileSync(baselinePath, 'utf8'))
  const cssLimit = (base.cssTotal?.gzip || 0) * 1.15
  const srcLimit = (base.sourceBytes || 0) * 1.2
  let failed = false
  if (cssTotal.gzip > cssLimit && cssLimit > 0) {
    console.error(
      `[size-report] FAIL: CSS gzip ${cssTotal.gzip} > baseline*1.15 (${cssLimit.toFixed(0)})`,
    )
    failed = true
  }
  if (sourceBytes > srcLimit && srcLimit > 0) {
    console.error(
      `[size-report] FAIL: sourceBytes ${sourceBytes} > baseline*1.2 (${srcLimit.toFixed(0)})`,
    )
    failed = true
  }
  if (failed) process.exit(1)
  console.log('[size-report] CHECK ok (within thresholds)')
}
