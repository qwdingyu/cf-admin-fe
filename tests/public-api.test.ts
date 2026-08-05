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
    expect(typeof root.createAdminTokenSession).toBe('function')
    expect(typeof root.createAdminRequest).toBe('function')
    expect(typeof root.createAdminRequestRaw).toBe('function')
    expect(typeof root.useAdminSidebar).toBe('function')
    expect(typeof root.useAdminListLoader).toBe('function')
    expect(typeof root.useNow).toBe('function')
    expect(typeof root.groupDefinitionsByName).toBe('function')
    expect(typeof root.auditSystemConfigSectionCoverage).toBe('function')
    expect(typeof root.useAdminTokenSession).toBe('function')
    expect(root.MAX_TOASTS).toBe(5)
    expect(root.DEFAULT_ADMIN_TOKEN_TTL_MS).toBe(8 * 60 * 60 * 1000)
  })

  it('exports pure utils from package root', () => {
    expect(typeof root.formatDate).toBe('function')
    expect(typeof root.toDateTimeLocalValue).toBe('function')
    expect(typeof root.downloadCsv).toBe('function')
    expect(typeof root.safeCsvCell).toBe('function')
    expect(typeof root.lockBodyScroll).toBe('function')
    expect(typeof root.formatCents).toBe('function')
    expect(typeof root.parseYuanToCents).toBe('function')
    expect(typeof root.createAdminUnauthorizedHandler).toBe('function')
    expect(typeof root.decideAdminRouteAccess).toBe('function')
    expect(typeof root.resolveAdminLoginRedirect).toBe('function')
    expect(typeof root.mergeAdminKitMessages).toBe('function')
    expect(root.adminKitMessages['zh-CN'].pagination.total).toBeTruthy()
    expect(typeof root.normalizeOtpDigits).toBe('function')
    expect(typeof root.isOtpComplete).toBe('function')
    expect(root.OTP_CODE_LENGTH).toBe(6)
  })

  it('exports shell components as Vue define objects', async () => {
    const components = await import('../src/components/index')

    expect(components.AdminPagination).toBeTruthy()
    expect(components.AdminModal).toBeTruthy()
    expect(components.ConfirmDialog).toBeTruthy()
    expect(components.ToastContainer).toBeTruthy()
    expect(components.ConfigField).toBeTruthy()
    expect(components.AdminShell).toBeTruthy()
    expect(components.AdminLoginShell).toBeTruthy()
    expect(typeof components.AdminPagination).toBe('object')
  })

  it('ships importable CSS entry with tokens and primitives', () => {
    const css = readFileSync(resolve(pkgRoot, 'src/styles/index.css'), 'utf8')
    expect(css).toContain("tokens.css")
    expect(css).toContain("admin-primitives.css")
    expect(css).toContain("login-primitives.css")
    const tokens = readFileSync(resolve(pkgRoot, 'src/styles/tokens.css'), 'utf8')
    expect(tokens).toContain('--admin-accent')
    expect(tokens).toContain('--admin-stack-gap')
    const primitives = readFileSync(resolve(pkgRoot, 'src/styles/admin-primitives.css'), 'utf8')
    expect(primitives).toContain('.admin-page')
    expect(primitives).toContain('.toolbar')
    expect(primitives).toContain('.lang-select')
    expect(primitives.length).toBeGreaterThan(1000)
    const loginCss = readFileSync(resolve(pkgRoot, 'src/styles/login-primitives.css'), 'utf8')
    expect(loginCss).toContain('.admin-login')
    expect(loginCss).toContain('.login-card')
  })

  it('declares utils, i18n, recipes and deep component exports in package.json', () => {
    const pkg = JSON.parse(readFileSync(resolve(pkgRoot, 'package.json'), 'utf8'))
    expect(pkg.exports['./utils']).toBeTruthy()
    expect(pkg.exports['./types']).toBeTruthy()
    expect(pkg.exports['./i18n']).toBeTruthy()
    expect(pkg.exports['./recipes/*']).toBeTruthy()
    expect(pkg.exports['./styles/login-primitives.css']).toBeTruthy()
    expect(pkg.exports['./components/ConfigField.vue']).toBeTruthy()
    expect(pkg.exports['./components/AdminShell.vue']).toBeTruthy()
    expect(pkg.exports['./components/AdminLoginShell.vue']).toBeTruthy()
  })
})
