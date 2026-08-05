/**
 * Generic admin Bearer-token session (localStorage + TTL).
 *
 * Products wire product-specific keys / impersonation / platform role on top.
 * Cookie-session products use {@link createAdminFlagSession} instead (no Bearer).
 */
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type StoredAdminToken = { token: string; expiry: number }

export const DEFAULT_ADMIN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000

export type CreateAdminTokenSessionOptions = {
  /** localStorage key (e.g. `admin_token`) */
  storageKey: string
  /** Session lifetime; default 8h to match typical verify-jwt session JWT */
  ttlMs?: number
  /** Override storage (tests); default `localStorage` when available */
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
 * Parse a stored token record.
 * - Object with token+expiry: honour TTL; clear key when expired
 * - Legacy bare string: keep for one-shot migration (no auto-clear)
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
          /* ignore */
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
 * Vue session handle for a single admin token key.
 * Call `readToken` from router guards outside setup.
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
      /* private mode */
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
 * Convenience composable: default key `admin_token`, 8h TTL (cf-shop shape).
 * Multi-tenant / impersonation products should call {@link createAdminTokenSession} directly.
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
