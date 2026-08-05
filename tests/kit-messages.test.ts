import { describe, expect, it } from 'vitest'
import {
  adminKitMessages,
  mergeAdminKitMessages,
} from '../src/i18n/kit-messages'

describe('adminKitMessages', () => {
  it('提供包含必需 kit 区块的 zh-CN 与 en', () => {
    for (const locale of ['zh-CN', 'en'] as const) {
      const m = adminKitMessages[locale]
      expect(m.pagination.total).toBeTruthy()
      expect(m.confirm.confirm).toBeTruthy()
      expect(m.confirm.requirePhrase).toBeTruthy()
      expect(m.adminModal.close).toBeTruthy()
      expect(m.adminConfigField.reset).toBeTruthy()
      expect(m.adminLayout.logout).toBeTruthy()
      expect(m.adminLogs.title).toBeTruthy()
      expect(m.adminLogs.colTime).toBeTruthy()
      expect(m.adminLogs.presetOrder).toBeTruthy()
      expect(m.adminConfig.title).toBeTruthy()
      expect(m.adminConfig.save).toBeTruthy()
      expect(m.adminConfig.loadFailed).toBeTruthy()
      expect(m.adminConfig.resetConfirm).toBeTruthy()
    }
  })

  it('mergeAdminKitMessages 允许宿主覆盖 kit 默认值', () => {
    const merged = mergeAdminKitMessages(
      { adminLayout: { logout: 'Sign out now' }, extra: 1 },
      'en',
    )
    expect(merged.adminLayout.logout).toBe('Sign out now')
    expect(merged.adminLayout.toggleSidebar).toBe('Menu')
    expect(merged.pagination.prev).toBe('Prev')
    expect(merged.extra).toBe(1)
  })
})
