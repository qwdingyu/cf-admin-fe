/**
 * Local boolean admin guard flag (cookie-session products).
 *
 * True session is the HTTP cookie (Better Auth / similar). This only stores a
 * fast localStorage marker for route guards — parallel to
 * {@link createAdminTokenSession} for Bearer products.
 *
 * Product owns: health probe, sign-in/out, OAuth/PKCE, ADMIN_* allowlists.
 * Kit owns: single-key read/write + one Vue ref handle (create once at module scope).
 */
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export const DEFAULT_ADMIN_FLAG_TRUTHY = '1'

export type CreateAdminFlagSessionOptions = {
  /** localStorage key (e.g. `cf_auth_admin_ok`) */
  storageKey: string
  /** Stored value when logged-in; default `'1'` */
  truthyValue?: string
  /** Override storage (tests); default `localStorage` when available */
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null
}

function resolveStorage(
  explicit?: CreateAdminFlagSessionOptions['storage'],
): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null {
  if (explicit !== undefined) return explicit
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function readAdminFlagFromStorage(
  storageKey: string,
  storage?: CreateAdminFlagSessionOptions['storage'],
  truthyValue: string = DEFAULT_ADMIN_FLAG_TRUTHY,
): boolean {
  const store = resolveStorage(storage)
  if (!store) return false
  try {
    return store.getItem(storageKey) === truthyValue
  } catch {
    return false
  }
}

export function writeAdminFlagToStorage(
  storageKey: string,
  ok: boolean,
  options?: {
    storage?: CreateAdminFlagSessionOptions['storage']
    truthyValue?: string
  },
): void {
  const store = resolveStorage(options?.storage)
  if (!store) return
  const truthy = options?.truthyValue ?? DEFAULT_ADMIN_FLAG_TRUTHY
  try {
    if (ok) store.setItem(storageKey, truthy)
    else store.removeItem(storageKey)
  } catch {
    /* private mode / quota */
  }
}

export type AdminFlagSession = {
  /** Reactive mirror of storage flag */
  loggedIn: Ref<boolean>
  isLoggedIn: ComputedRef<boolean>
  /** Read storage (and optionally refresh ref when called as session.readFlag) */
  readFlag: () => boolean
  /** Single write entry — true sets truthy, false removes */
  writeFlag: (ok: boolean) => void
  markLoggedIn: () => void
  clearSession: () => void
  storageKey: string
  truthyValue: string
}

/**
 * Vue session handle for a cookie-admin local guard flag.
 * Create **once** at product module scope (same pattern as createAdminTokenSession).
 */
export function createAdminFlagSession(
  options: CreateAdminFlagSessionOptions,
): AdminFlagSession {
  const storageKey = options.storageKey
  const truthyValue = options.truthyValue ?? DEFAULT_ADMIN_FLAG_TRUTHY
  // When `storage` option is omitted, re-resolve each call so tests can stub
  // localStorage after module load (node has no localStorage by default).
  const explicitStorage = options.storage

  function store() {
    return resolveStorage(explicitStorage)
  }

  function readFlag(): boolean {
    return readAdminFlagFromStorage(storageKey, store(), truthyValue)
  }

  const loggedIn = ref(readFlag())
  const isLoggedIn = computed(() => loggedIn.value)

  function writeFlag(ok: boolean): void {
    writeAdminFlagToStorage(storageKey, ok, { storage: store(), truthyValue })
    loggedIn.value = ok
  }

  function markLoggedIn(): void {
    writeFlag(true)
  }

  function clearSession(): void {
    writeFlag(false)
  }

  return {
    loggedIn,
    isLoggedIn,
    readFlag,
    writeFlag,
    markLoggedIn,
    clearSession,
    storageKey,
    truthyValue,
  }
}
