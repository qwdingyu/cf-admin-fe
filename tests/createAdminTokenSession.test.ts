import { describe, expect, it } from 'vitest'
import {
  createAdminTokenSession,
  parseStoredAdminToken,
  readAdminTokenFromStorage,
} from '../src/composables/createAdminTokenSession'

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

describe('创建管理员令牌会话', () => {
  it('parseStoredAdminToken 遵循 TTL 并清除过期令牌', () => {
    const storage = memoryStorage()
    const expired = JSON.stringify({ token: 't1', expiry: Date.now() - 1000 })
    expect(parseStoredAdminToken(expired, { storageKey: 'k', storage })).toBe('')
    expect(storage.getItem('k')).toBeNull()

    const live = JSON.stringify({ token: 't2', expiry: Date.now() + 60_000 })
    expect(parseStoredAdminToken(live)).toBe('t2')
  })

  it('保留旧版裸字符串令牌', () => {
    expect(parseStoredAdminToken('legacy-raw')).toBe('legacy-raw')
  })

  it('setToken / clearToken 通过 storage 往返', () => {
    const storage = memoryStorage()
    const session = createAdminTokenSession({
      storageKey: 'admin_token',
      storage,
      ttlMs: 60_000,
    })
    expect(session.isLoggedIn.value).toBe(false)
    session.setToken('abc')
    expect(session.token.value).toBe('abc')
    expect(session.isLoggedIn.value).toBe(true)
    expect(readAdminTokenFromStorage('admin_token', storage)).toBe('abc')
    session.clearToken()
    expect(session.token.value).toBe('')
    expect(storage.getItem('admin_token')).toBeNull()
  })
})
