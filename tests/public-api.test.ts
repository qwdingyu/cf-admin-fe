import { describe, expect, it } from 'vitest'
import * as root from '@usethink/cf-admin-fe'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkgRoot = resolve(here, '..')

describe('cf-admin-fe public API surface', () => {
  it('exports required composables from package root', () => {
    expect(typeof root.useTablePagination).toBe('function')
    expect(typeof root.useTableSelection).toBe('function')
    expect(typeof root.useConfirmDialog).toBe('function')
    expect(typeof root.useToast).toBe('function')
    expect(typeof root.useAdminBatchOperation).toBe('function')
    expect(typeof root.writeClipboardText).toBe('function')
    expect(root.MAX_TOASTS).toBe(5)
  })

  it('exports shell components as Vue define objects', async () => {
    const components = await import('../src/components/index.ts')
    expect(components.AdminPagination).toBeTruthy()
    expect(components.AdminModal).toBeTruthy()
    expect(components.ConfirmDialog).toBeTruthy()
    expect(components.ToastContainer).toBeTruthy()
    // Vue SFC default export is an object with name or setup/render
    expect(typeof components.AdminPagination).toBe('object')
  })

  it('ships importable CSS entry with tokens and primitives', () => {
    const css = readFileSync(resolve(pkgRoot, 'src/styles/index.css'), 'utf8')
    expect(css).toContain("tokens.css")
    expect(css).toContain("admin-primitives.css")
    const tokens = readFileSync(resolve(pkgRoot, 'src/styles/tokens.css'), 'utf8')
    expect(tokens).toContain('--admin-accent')
    expect(tokens).toContain('--admin-stack-gap')
    const primitives = readFileSync(resolve(pkgRoot, 'src/styles/admin-primitives.css'), 'utf8')
    expect(primitives).toContain('.admin-page')
    expect(primitives).toContain('.toolbar')
    expect(primitives.length).toBeGreaterThan(1000)
  })
})
