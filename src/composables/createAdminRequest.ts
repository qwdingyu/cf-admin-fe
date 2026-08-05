/**
 * Factory for product admin HTTP clients.
 *
 * CF products differ on:
 * - Auth: Bearer JWT (shop/lottery) vs cookie session (cf-auth)
 * - Success envelope: `res.ok` only vs `res.ok && data.ok`
 * - Error field: `error` vs `message`
 * - 401 side effects: clear token / full session wipe / redirect
 * - Token source: closure getToken vs per-call `token` (shop api/admin.ts)
 *
 * Domain API methods stay in the product; this only unifies fetch + headers + 401.
 */

export type AdminRequestResultMode = 'http-ok' | 'ok-envelope'

/** Structured error so products can map to AdminApiError without re-parsing messages. */
export class AdminRequestError extends Error {
  readonly status: number
  readonly code?: string
  readonly data: Record<string, unknown>
  readonly response?: Response

  constructor(
    message: string,
    status: number,
    options?: {
      code?: string
      data?: Record<string, unknown>
      response?: Response
    },
  ) {
    super(message)
    this.name = 'AdminRequestError'
    this.status = status
    this.code = options?.code
    this.data = options?.data ?? {}
    this.response = options?.response
  }
}

export type CreateAdminRequestOptions = {
  /** Optional API prefix (e.g. `''` or origin). Path may still be absolute. */
  baseUrl?: string
  /** Return current Bearer token; omit / empty → no Authorization header */
  getToken?: () => string | null | undefined
  /** fetch credentials; cookie admins use `include` */
  credentials?: RequestCredentials
  /**
   * - `http-ok`: success when `res.ok` (cf-shop admin.ts style; body may omit `ok`)
   * - `ok-envelope`: success when `res.ok && data.ok` (lottery / many list APIs)
   */
  resultMode?: AdminRequestResultMode
  /** Prefer `error` (shop) or `message` (lottery) when building Error */
  errorField?: 'error' | 'message' | 'auto'
  /** Called on HTTP 401 before throw; product clears session + redirects */
  onUnauthorized?: (ctx: {
    path: string
    data: Record<string, unknown>
    response: Response
  }) => void
  /**
   * Called after a successful response is accepted (http-ok / ok-envelope).
   * Cookie admins use this to heal a missing local guard flag without wrapping
   * every call site (cf-auth pattern). Bearer products usually omit.
   */
  onSuccess?: (ctx: {
    path: string
    data: Record<string, unknown>
    response: Response
  }) => void
  /**
   * When false, 401 still throws but skips onUnauthorized
   * (login token probe must not wipe an existing session).
   */
  redirectOnUnauthorized?: boolean
  /** Extra default headers merged under per-call headers */
  defaultHeaders?: HeadersInit
  /**
   * Optional message override for 401 when redirect is skipped (token probe).
   * Shop uses a fixed “管理令牌无效” string with code INVALID_ADMIN_TOKEN.
   */
  unauthorizedProbeMessage?: string
  unauthorizedProbeCode?: string
}

export type AdminRequestCallOptions = RequestInit & {
  /** Query string object; undefined/'' values skipped */
  params?: Record<string, string | number | boolean | Array<string | number> | undefined | null>
  /** Override factory default for this call */
  redirectOnUnauthorized?: boolean
  /**
   * Per-call Bearer token (shop passes token into every domain API method).
   * When set (including empty string), overrides factory `getToken`.
   */
  token?: string | null
}

export type AdminRequestFn = <T = unknown>(
  path: string,
  options?: AdminRequestCallOptions,
) => Promise<T>

/**
 * Non-JSON admin fetch (blob template / export downloads).
 * Does not parse success bodies; only checks `res.ok` and handles 401.
 */
export type AdminRequestRawFn = (
  path: string,
  options?: AdminRequestCallOptions,
) => Promise<Response>

function joinUrl(baseUrl: string, path: string): string {
  if (!baseUrl) return path
  if (/^https?:\/\//i.test(path)) return path
  const base = baseUrl.replace(/\/+$/, '')
  const rel = path.startsWith('/') ? path : `/${path}`
  return `${base}${rel}`
}

function appendParams(
  url: string,
  params?: AdminRequestCallOptions['params'],
): string {
  if (!params) return url
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query.set(key, Array.isArray(value) ? value.join(',') : String(value))
  }
  const qs = query.toString()
  if (!qs) return url
  return url.includes('?') ? `${url}&${qs}` : `${url}?${qs}`
}

function pickErrorMessage(
  data: Record<string, unknown>,
  status: number,
  errorField: CreateAdminRequestOptions['errorField'],
): string {
  const err = typeof data.error === 'string' ? data.error : ''
  const msg = typeof data.message === 'string' ? data.message : ''
  if (errorField === 'error') return err || msg || `请求失败（${status}）`
  if (errorField === 'message') return msg || err || `请求失败（${status}）`
  return msg || err || `请求失败（${status}）`
}

function pickCode(data: Record<string, unknown>): string | undefined {
  return typeof data.code === 'string' ? data.code : undefined
}

function isSuccess(
  res: Response,
  data: Record<string, unknown>,
  mode: AdminRequestResultMode,
): boolean {
  if (!res.ok) return false
  if (mode === 'http-ok') return true
  // ok-envelope (lottery / many CF admin APIs): require explicit ok:true
  return data.ok === true
}

/**
 * Build a reusable `adminRequest(path, init)` function.
 */
export function createAdminRequest(factory: CreateAdminRequestOptions = {}): AdminRequestFn {
  const baseUrl = factory.baseUrl ?? ''
  const resultMode: AdminRequestResultMode = factory.resultMode ?? 'ok-envelope'
  const errorField = factory.errorField ?? 'auto'
  const defaultRedirect = factory.redirectOnUnauthorized !== false

  return async function adminRequest<T = unknown>(
    path: string,
    options: AdminRequestCallOptions = {},
  ): Promise<T> {
    const {
      params,
      redirectOnUnauthorized = defaultRedirect,
      headers: callHeaders,
      token: callToken,
      ...fetchOptions
    } = options

    const url = appendParams(joinUrl(baseUrl, path), params)
    const headers = new Headers(factory.defaultHeaders)
    if (callHeaders) {
      const extra = new Headers(callHeaders)
      extra.forEach((value, key) => headers.set(key, value))
    }

    const token =
      callToken !== undefined ? callToken : factory.getToken?.()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    // JSON default; FormData must keep browser multipart boundary.
    if (!(fetchOptions.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    const res = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: factory.credentials ?? fetchOptions.credentials,
    })

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>

    if (res.status === 401) {
      if (redirectOnUnauthorized && factory.onUnauthorized) {
        factory.onUnauthorized({ path, data, response: res })
      }
      const probe = !redirectOnUnauthorized
      const message = probe
        ? factory.unauthorizedProbeMessage ||
          pickErrorMessage(data, 401, errorField) ||
          '登录已过期，请重新登录'
        : pickErrorMessage(data, 401, errorField) || '登录已过期，请重新登录'
      const code = probe
        ? factory.unauthorizedProbeCode || pickCode(data) || 'UNAUTHORIZED'
        : pickCode(data) || 'UNAUTHORIZED'
      throw new AdminRequestError(message, 401, { code, data, response: res })
    }

    if (!isSuccess(res, data, resultMode)) {
      throw new AdminRequestError(pickErrorMessage(data, res.status, errorField), res.status, {
        code: pickCode(data) || 'ADMIN_ERROR',
        data,
        response: res,
      })
    }

    try {
      factory.onSuccess?.({ path, data, response: res })
    } catch {
      /* product heal must not break successful payloads */
    }

    return data as T
  }
}

/**
 * Build a raw `adminRequestRaw(path, init)` for binary / non-JSON responses.
 * Shares token, params, headers, and 401 behaviour with {@link createAdminRequest}.
 */
export function createAdminRequestRaw(
  factory: CreateAdminRequestOptions = {},
): AdminRequestRawFn {
  const baseUrl = factory.baseUrl ?? ''
  const errorField = factory.errorField ?? 'auto'
  const defaultRedirect = factory.redirectOnUnauthorized !== false

  return async function adminRequestRaw(
    path: string,
    options: AdminRequestCallOptions = {},
  ): Promise<Response> {
    const {
      params,
      redirectOnUnauthorized = defaultRedirect,
      headers: callHeaders,
      token: callToken,
      ...fetchOptions
    } = options

    const url = appendParams(joinUrl(baseUrl, path), params)
    const headers = new Headers(factory.defaultHeaders)
    if (callHeaders) {
      const extra = new Headers(callHeaders)
      extra.forEach((value, key) => headers.set(key, value))
    }

    const token = callToken !== undefined ? callToken : factory.getToken?.()
    if (token) headers.set('Authorization', `Bearer ${token}`)

    // Do not force JSON Content-Type on raw downloads.
    const res = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: factory.credentials ?? fetchOptions.credentials,
    })

    if (res.ok) {
      // Align with createAdminRequest: cookie flag heal / product hooks on raw downloads too.
      try {
        factory.onSuccess?.({ path, data: {}, response: res })
      } catch {
        /* product heal must not break successful downloads */
      }
      return res
    }

    const data = (await res
      .clone()
      .json()
      .catch(() => ({}))) as Record<string, unknown>

    if (res.status === 401) {
      if (redirectOnUnauthorized && factory.onUnauthorized) {
        factory.onUnauthorized({ path, data, response: res })
      }
      const probe = !redirectOnUnauthorized
      const message = probe
        ? factory.unauthorizedProbeMessage ||
          pickErrorMessage(data, 401, errorField) ||
          '登录已过期，请重新登录'
        : pickErrorMessage(data, 401, errorField) || '登录已过期，请重新登录'
      const code = probe
        ? factory.unauthorizedProbeCode || pickCode(data) || 'UNAUTHORIZED'
        : pickCode(data) || 'UNAUTHORIZED'
      throw new AdminRequestError(message, 401, { code, data, response: res })
    }

    throw new AdminRequestError(
      pickErrorMessage(data, res.status, errorField) || `Admin request failed: ${res.status}`,
      res.status,
      {
        code: pickCode(data) || 'ADMIN_ERROR',
        data,
        response: res,
      },
    )
  }
}
