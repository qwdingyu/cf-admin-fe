import { describe, expect, it } from 'vitest'
import {
  createAdminFlagSession,
  readAdminFlagFromStorage,
  writeAdminFlagToStorage,
} from '../src/composables/createAdminFlagSession'

function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial))
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
    _map: map,
  }
}

describe('创建管理员标志会话', () => {
  it('read/write 纯辅助函数使用真值', () => {
    const storage = memoryStorage()
    expect(readAdminFlagFromStorage('cf_flag', storage)).toBe(false)
    writeAdminFlagToStorage('cf_flag', true, { storage })
    expect(storage.getItem('cf_flag')).toBe('1')
    expect(readAdminFlagFromStorage('cf_flag', storage)).toBe(true)
    writeAdminFlagToStorage('cf_flag', false, { storage })
    expect(storage.getItem('cf_flag')).toBeNull()
  })

  it('自定义 truthyValue', () => {
    const storage = memoryStorage()
    writeAdminFlagToStorage('k', true, { storage, truthyValue: 'yes' })
    expect(storage.getItem('k')).toBe('yes')
    expect(readAdminFlagFromStorage('k', storage, 'yes')).toBe(true)
    expect(readAdminFlagFromStorage('k', storage, '1')).toBe(false)
  })

  it('会话保持 ref 同步（模块级句柄）', () => {
    const storage = memoryStorage()
    const session = createAdminFlagSession({
      storageKey: 'cf_auth_admin_ok',
      storage,
    })
    expect(session.isLoggedIn.value).toBe(false)
    session.markLoggedIn()
    expect(session.isLoggedIn.value).toBe(true)
    expect(session.readFlag()).toBe(true)
    expect(storage.getItem('cf_auth_admin_ok')).toBe('1')
    session.clearSession()
    expect(session.isLoggedIn.value).toBe(false)
    expect(storage.getItem('cf_auth_admin_ok')).toBeNull()
  })

  it('writeFlag(false) 即清除；writeFlag(true) 即标记', () => {
    const storage = memoryStorage()
    const session = createAdminFlagSession({ storageKey: 'f', storage })
    session.writeFlag(true)
    expect(session.loggedIn.value).toBe(true)
    session.writeFlag(false)
    expect(session.loggedIn.value).toBe(false)
  })
})
