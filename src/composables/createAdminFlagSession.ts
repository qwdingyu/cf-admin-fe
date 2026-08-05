/**
 * Cookie 会话产品用的本地布尔管理端守卫 flag。
 *
 * 真正的会话在 HTTP cookie（Better Auth 等）；此处只存 localStorage 快路径标记，
 * 供路由守卫使用——与 Bearer 产品的 {@link createAdminTokenSession} 对称。
 *
 * 产品负责：健康探测、登录/登出、OAuth/PKCE、ADMIN_* 白名单。
 * 套件负责：单 key 读写 + 一个 Vue ref 句柄（在模块作用域创建一次）。
 */
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export const DEFAULT_ADMIN_FLAG_TRUTHY = '1'

export type CreateAdminFlagSessionOptions = {
  /** localStorage 键名（如 `cf_auth_admin_ok`） */
  storageKey: string
  /** 已登录时写入的值；默认 `'1'` */
  truthyValue?: string
  /** 覆盖存储实现（测试用）；默认在可用时用 `localStorage` */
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
    /* 隐私模式 / 配额不足 */
  }
}

export type AdminFlagSession = {
  /** 与 storage flag 同步的响应式镜像 */
  loggedIn: Ref<boolean>
  isLoggedIn: ComputedRef<boolean>
  /** 读 storage（作为 session.readFlag 调用时也可刷新 ref） */
  readFlag: () => boolean
  /** 唯一写入入口：true 写入 truthy，false 删除键 */
  writeFlag: (ok: boolean) => void
  markLoggedIn: () => void
  clearSession: () => void
  storageKey: string
  truthyValue: string
}

/**
 * Cookie 管理端本地守卫 flag 的 Vue 会话句柄。
 * 在产品模块作用域 **创建一次**（与 createAdminTokenSession 同模式）。
 */
export function createAdminFlagSession(
  options: CreateAdminFlagSessionOptions,
): AdminFlagSession {
  const storageKey = options.storageKey
  const truthyValue = options.truthyValue ?? DEFAULT_ADMIN_FLAG_TRUTHY
  // 未传 `storage` 时每次调用重新解析，便于测试在模块加载后再 stub localStorage
  // （Node 默认没有 localStorage）。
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
