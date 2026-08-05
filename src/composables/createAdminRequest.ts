/**
 * 产品管理端 HTTP 客户端工厂。
 *
 * CF 各产品差异点：
 * - 认证：Bearer JWT（shop/lottery）vs cookie 会话（cf-auth）
 * - 成功判定：仅 `res.ok` vs `res.ok && data.ok`
 * - 错误字段：`error` vs `message`
 * - 401 副作用：清 token / 整会话清空 / 跳转登录
 * - Token 来源：闭包 `getToken` vs 每次调用传 `token`（shop 的 api/admin.ts）
 *
 * 业务 API 方法仍在产品侧；此处只统一 fetch、请求头与 401 处理。
 */

export type AdminRequestResultMode = 'http-ok' | 'ok-envelope'

/** 结构化错误，便于产品映射到 AdminApiError，无需再解析 message 字符串。 */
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
  /** 可选 API 前缀（如 `''` 或 origin）。path 仍可为绝对地址。 */
  baseUrl?: string
  /** 返回当前 Bearer token；省略/空 → 不带 Authorization */
  getToken?: () => string | null | undefined
  /** fetch credentials；cookie 管理端用 `include` */
  credentials?: RequestCredentials
  /**
   * - `http-ok`：`res.ok` 即成功（cf-shop admin.ts 风格；body 可无 `ok`）
   * - `ok-envelope`：`res.ok && data.ok`（lottery / 多数列表接口）
   */
  resultMode?: AdminRequestResultMode
  /** 构造 Error 时优先取 `error`（shop）或 `message`（lottery） */
  errorField?: 'error' | 'message' | 'auto'
  /** HTTP 401 且抛错前调用；产品负责清会话并跳转登录 */
  onUnauthorized?: (ctx: {
    path: string
    data: Record<string, unknown>
    response: Response
  }) => void
  /**
   * 成功响应被接受后调用（http-ok / ok-envelope）。
   * Cookie 管理端用来「治愈」缺失的本地守卫 flag，无需每个调用点包一层（cf-auth 模式）。
   * Bearer 产品通常省略。
   */
  onSuccess?: (ctx: {
    path: string
    data: Record<string, unknown>
    response: Response
  }) => void
  /**
   * 为 false 时：401 仍抛错，但跳过 onUnauthorized
   * （登录探测 token 时不得清掉已有会话）。
   */
  redirectOnUnauthorized?: boolean
  /** 默认请求头，会被单次调用的 headers 覆盖合并 */
  defaultHeaders?: HeadersInit
  /**
   * 跳过跳转时（token 探测）401 文案覆盖。
   * Shop 使用固定「管理令牌无效」与 code INVALID_ADMIN_TOKEN。
   */
  unauthorizedProbeMessage?: string
  unauthorizedProbeCode?: string
}

export type AdminRequestCallOptions = RequestInit & {
  /** 查询参数；undefined / '' 会跳过 */
  params?: Record<string, string | number | boolean | Array<string | number> | undefined | null>
  /** 覆盖工厂对本调用的 redirectOnUnauthorized 默认 */
  redirectOnUnauthorized?: boolean
  /**
   * 单次调用的 Bearer token（shop 每个域 API 方法都会传入）。
   * 已设置时（含空字符串）覆盖工厂 `getToken`。
   */
  token?: string | null
}

export type AdminRequestFn = <T = unknown>(
  path: string,
  options?: AdminRequestCallOptions,
) => Promise<T>

/**
 * 非 JSON 管理端请求（blob 模板 / 导出下载）。
 * 不解析成功 body；只检查 `res.ok` 并处理 401。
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
  // ok-envelope（lottery / 多数 CF 管理端 API）：要求显式 ok:true
  return data.ok === true
}

/**
 * 构建可复用的 `adminRequest(path, init)`。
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

    // 默认 JSON；FormData 须保留浏览器 multipart boundary。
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
      /* 产品侧 heal 不得打断已成功的载荷 */
    }

    return data as T
  }
}

/**
 * 构建 raw `adminRequestRaw(path, init)`，用于二进制 / 非 JSON 响应。
 * 与 {@link createAdminRequest} 共享 token、params、headers 与 401 行为。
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

    // raw 下载不强加 JSON Content-Type。
    const res = await fetch(url, {
      ...fetchOptions,
      headers,
      credentials: factory.credentials ?? fetchOptions.credentials,
    })

    if (res.ok) {
      // 与 createAdminRequest 对齐：raw 下载也可触发 cookie flag 治愈 / 产品钩子。
      try {
        factory.onSuccess?.({ path, data: {}, response: res })
      } catch {
        /* 产品侧 heal 不得打断已成功的下载 */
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
      pickErrorMessage(data, res.status, errorField) || `管理端请求失败：${res.status}`,
      res.status,
      {
        code: pickCode(data) || 'ADMIN_ERROR',
        data,
        response: res,
      },
    )
  }
}
