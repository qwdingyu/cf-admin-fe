import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AdminRequestError,
  createAdminRequest,
  createAdminRequestRaw,
} from '../src/composables/createAdminRequest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('创建管理员请求', () => {
  it('附带 Bearer token 和 JSON content-type', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ ok: true, items: [] }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const adminRequest = createAdminRequest({
      getToken: () => 'tok-1',
      resultMode: 'ok-envelope',
    })
    const data = await adminRequest<{ ok: boolean }>('/api/admin/x', { method: 'GET' })
    expect(data.ok).toBe(true)

    expect(fetchMock).toHaveBeenCalled()
    const init = fetchMock.mock.calls[0]![1]
    const headers = new Headers(init?.headers)
    expect(headers.get('Authorization')).toBe('Bearer tok-1')
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  it('单次调用的 token 覆盖工厂 getToken', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const adminRequest = createAdminRequest({
      getToken: () => 'factory-tok',
      resultMode: 'http-ok',
    })
    await adminRequest('/api/admin/x', { token: 'call-tok' })
    const headers = new Headers(fetchMock.mock.calls[0]![1]?.headers)
    expect(headers.get('Authorization')).toBe('Bearer call-tok')
  })

  it('追加查询参数并跳过空值', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      expect(String(url)).toContain('page=2')
      expect(String(url)).not.toContain('empty')
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const adminRequest = createAdminRequest({ resultMode: 'http-ok' })
    await adminRequest('/api/admin/list', {
      params: { page: 2, empty: '', skip: undefined },
    })
  })

  it('启用时 401 触发 onUnauthorized', async () => {
    const onUnauthorized = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ message: 'gone' }), { status: 401 })),
    )

    const adminRequest = createAdminRequest({ onUnauthorized, errorField: 'message' })
    await expect(adminRequest('/api/admin/x')).rejects.toThrow(/gone|过期/)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('redirectOnUnauthorized 为 false 时跳过 onUnauthorized 并使用探测消息', async () => {
    const onUnauthorized = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ error: 'bad' }), { status: 401 })),
    )

    const adminRequest = createAdminRequest({
      onUnauthorized,
      errorField: 'error',
      unauthorizedProbeMessage: '管理令牌无效',
      unauthorizedProbeCode: 'INVALID_ADMIN_TOKEN',
    })
    try {
      await adminRequest('/api/admin/session', { redirectOnUnauthorized: false })
      expect.fail('should throw')
    } catch (err) {
      expect(onUnauthorized).not.toHaveBeenCalled()
      expect(err).toBeInstanceOf(AdminRequestError)
      const e = err as AdminRequestError
      expect(e.status).toBe(401)
      expect(e.message).toBe('管理令牌无效')
      expect(e.code).toBe('INVALID_ADMIN_TOKEN')
    }
  })

  it('ok-envelope 在 ok:false 时抛出 AdminRequestError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, message: 'nope', code: 'X' }), { status: 200 }),
      ),
    )
    const adminRequest = createAdminRequest({ resultMode: 'ok-envelope', errorField: 'message' })
    try {
      await adminRequest('/api/admin/x')
      expect.fail('should throw')
    } catch (err) {
      expect(err).toBeInstanceOf(AdminRequestError)
      const e = err as AdminRequestError
      expect(e.message).toBe('nope')
      expect(e.code).toBe('X')
      expect(e.status).toBe(200)
    }
  })

  it('http-ok 接受没有 ok 字段的响应体', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ items: [1] }), { status: 200 })),
    )
    const adminRequest = createAdminRequest({ resultMode: 'http-ok' })
    const data = await adminRequest<{ items: number[] }>('/api/admin/x')
    expect(data.items).toEqual([1])
  })

  it('FormData 不强制 Content-Type', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const adminRequest = createAdminRequest({ resultMode: 'ok-envelope' })
    const fd = new FormData()
    fd.append('f', '1')
    await adminRequest('/api/admin/upload', { method: 'POST', body: fd })
    const init = fetchMock.mock.calls[0]![1]
    const headers = new Headers(init?.headers)
    expect(headers.get('Content-Type')).toBeNull()
  })

  it('cookie 管理员传递 credentials: include（无 Authorization）', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const adminRequest = createAdminRequest({
      credentials: 'include',
      resultMode: 'ok-envelope',
    })
    await adminRequest('/api/admin/health')
    const init = fetchMock.mock.calls[0]![1]
    expect(init?.credentials).toBe('include')
    const headers = new Headers(init?.headers)
    expect(headers.get('Authorization')).toBeNull()
  })

  it('请求成功后调用 onSuccess（flag 修复钩子）', async () => {
    const onSuccess = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ ok: true, n: 1 }), { status: 200 })),
    )
    const adminRequest = createAdminRequest({
      resultMode: 'ok-envelope',
      credentials: 'include',
      onSuccess,
    })
    await adminRequest('/api/admin/x')
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess.mock.calls[0]![0].path).toBe('/api/admin/x')
    expect(onSuccess.mock.calls[0]![0].data).toEqual({ ok: true, n: 1 })
  })

  it('ok-envelope 失败时不调用 onSuccess', async () => {
    const onSuccess = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, message: 'no' }), { status: 200 }),
      ),
    )
    const adminRequest = createAdminRequest({ resultMode: 'ok-envelope', onSuccess })
    await expect(adminRequest('/api/admin/x')).rejects.toBeTruthy()
    expect(onSuccess).not.toHaveBeenCalled()
  })
})

describe('创建原始管理员请求', () => {
  it('ok 时返回 Response 且不解析响应体', async () => {
    const body = new Uint8Array([1, 2, 3])
    const fetchMock = vi.fn<typeof fetch>(
      async () =>
        new Response(body, {
          status: 200,
          headers: { 'Content-Type': 'application/octet-stream' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const raw = createAdminRequestRaw({
      getToken: () => 'tok',
      errorField: 'error',
    })
    const res = await raw('/api/admin/export')
    expect(res.ok).toBe(true)
    expect(await res.arrayBuffer()).toEqual(body.buffer)
    const headers = new Headers(fetchMock.mock.calls[0]![1]?.headers)
    expect(headers.get('Authorization')).toBe('Bearer tok')
    expect(headers.get('Content-Type')).toBeNull()
  })

  it('401 时抛出 AdminRequestError 并调用 onUnauthorized', async () => {
    const onUnauthorized = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: 'gone' }), { status: 401 }),
      ),
    )
    const raw = createAdminRequestRaw({
      onUnauthorized,
      errorField: 'error',
    })
    await expect(raw('/api/admin/export')).rejects.toBeInstanceOf(AdminRequestError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('遵循单次调用的 token 覆盖', async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response(new Uint8Array([9]), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const raw = createAdminRequestRaw({ getToken: () => 'factory' })
    await raw('/api/admin/x', { token: 'call' })
    const headers = new Headers(fetchMock.mock.calls[0]![1]?.headers)
    expect(headers.get('Authorization')).toBe('Bearer call')
  })

  it('ok 原始响应后调用 onSuccess（cookie 修复对齐）', async () => {
    const onSuccess = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Uint8Array([1]), { status: 200 })),
    )
    const raw = createAdminRequestRaw({
      credentials: 'include',
      onSuccess,
    })
    await raw('/api/admin/export')
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess.mock.calls[0]![0].path).toBe('/api/admin/export')
    expect(onSuccess.mock.calls[0]![0].data).toEqual({})
  })

  it('原始响应非 ok 时不调用 onSuccess', async () => {
    const onSuccess = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: 'no' }), { status: 500 }),
      ),
    )
    const raw = createAdminRequestRaw({ onSuccess, errorField: 'error' })
    await expect(raw('/api/admin/export')).rejects.toBeInstanceOf(AdminRequestError)
    expect(onSuccess).not.toHaveBeenCalled()
  })
})



