/**
 * 将未知的 catch 值规范化为管理端 toast / loading 展示用的字符串。
 *
 * 供 cf-shop / cf-lottery / cf-auth 管理端 UI 共用，它们反复编写：
 * `err instanceof Error ? err.message : fallback`。
 */

export function toErrorMessage(error: unknown, fallback = ''): string {
  if (error instanceof Error) {
    const message = error.message.trim()
    return message || fallback
  }

  if (typeof error === 'string') {
    const message = error.trim()
    return message || fallback
  }

  if (error != null && typeof error === 'object' && 'message' in error) {
    const raw = (error as { message: unknown }).message
    if (typeof raw === 'string') {
      const message = raw.trim()
      if (message) return message
    }
  }

  if (fallback) return fallback
  if (error == null) return ''

  const asString = String(error).trim()
  return asString || fallback
}
