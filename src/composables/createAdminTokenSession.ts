/**
 * 通用管理端 Bearer token 会话（localStorage + TTL）。
 *
 * 产品在其上叠加产品专属 key / 伪装 / 平台角色。
 * Cookie 会话产品改用 {@link createAdminFlagSession}（无 Bearer）。
 */
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type StoredAdminToken = { token: string; expiry: number }

export const DEFAULT_ADMIN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000

export type CreateAdminTokenSessionOptions = {
  /** localStorage 键名（如 `admin_token`） */
  storageKey: string
  /** 会话有效期；默认 8 小时，对齐常见 verify-jwt 会话 JWT */
  ttlMs?: number
  /** 覆盖存储实现（测试用）；默认在可用时用 `localStorage` */
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
}

function resolveStorage(
  explicit?: CreateAdminTokenSessionOptions['storage'],
): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null {
  if (explicit !== undefined) return explicit
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

/**
 * 解析已存储的 token 记录。
 * - 含 token+expiry 的对象：遵守 TTL；过期则清除键
 * - 旧版裸字符串：保留一次迁移（不自动清除）
 */
export function parseStoredAdminToken(
  raw: string | null,
  options?: { storageKey?: string; storage?: CreateAdminTokenSessionOptions['storage'] },
): string {
  if (!raw) return ''
  const storage = resolveStorage(options?.storage)
  try {
    const parsed = JSON.parse(raw) as StoredAdminToken
    if (typeof parsed.token === 'string' && typeof parsed.expiry === 'number') {
      if (Date.now() < parsed.expiry) return parsed.token
      if (options?.storageKey && storage) {
        try {
          storage.removeItem(options.storageKey)
        } catch {
          /* 忽略清除失败 */
        }
      }
      return ''
    }
    return ''
  } catch {
    return raw
  }
}

export function readAdminTokenFromStorage(
  storageKey: string,
  storage?: CreateAdminTokenSessionOptions['storage'],
): string {
  const store = resolveStorage(storage)
  if (!store) return ''
  try {
    return parseStoredAdminToken(store.getItem(storageKey), { storageKey, storage: store })
  } catch {
    return ''
  }
}

export type AdminTokenSession = {
  token: Ref<string>
  isLoggedIn: ComputedRef<boolean>
  setToken: (value: string) => void
  clearToken: () => void
  readToken: () => string
  storageKey: string
  ttlMs: number
}

/**
 * 单个管理端 token 键的 Vue 会话句柄。
 * 在 setup 外的路由守卫中调用 `readToken`。
 */
export function createAdminTokenSession(
  options: CreateAdminTokenSessionOptions,
): AdminTokenSession {
  const storageKey = options.storageKey
  const ttlMs = options.ttlMs ?? DEFAULT_ADMIN_TOKEN_TTL_MS
  const storage = resolveStorage(options.storage)

  function readToken(): string {
    return readAdminTokenFromStorage(storageKey, storage)
  }

  const token = ref<string>(readToken())
  const isLoggedIn = computed(() => !!token.value)

  function setToken(value: string) {
    const stored: StoredAdminToken = { token: value, expiry: Date.now() + ttlMs }
    token.value = value
    if (!storage) return
    try {
      storage.setItem(storageKey, JSON.stringify(stored))
    } catch {
      /* 隐私模式 */
    }
  }

  function clearToken() {
    token.value = ''
    if (!storage) return
    try {
      storage.removeItem(storageKey)
    } catch {
      /* ignore */
    }
  }

  return {
    token,
    isLoggedIn,
    setToken,
    clearToken,
    readToken,
    storageKey,
    ttlMs,
  }
}

/**
 * 便捷组合式：默认键 `admin_token`、8 小时 TTL（cf-shop 形态）。
 * 多租户 / 伪装登录产品应直接调用 {@link createAdminTokenSession}。
 */
export function useAdminTokenSession(
  options?: Partial<CreateAdminTokenSessionOptions>,
): AdminTokenSession {
  return createAdminTokenSession({
    storageKey: options?.storageKey ?? 'admin_token',
    ttlMs: options?.ttlMs,
    storage: options?.storage,
  })
}
