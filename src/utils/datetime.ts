/**
 * 供 CF 产品管理员共用的日期时间辅助函数。
 * 纯函数 — 不依赖 Vue，不含领域标签。
 */

function pad(num: number): string {
  return String(num).padStart(2, '0')
}

/**
 * ISO 字符串 / Date → 本地 `YYYY-MM-DD HH:mm:ss`；空值 → `-`。
 * 接受 `Date` 对象，使 cookie/JSON 管理表格无需产品包装层（cf-auth）。
 */
export function formatDate(value?: string | Date | null): string {
  if (value == null || value === '') return '-'
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '-'
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())} ${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 后端时间 → `datetime-local` 输入值（本地挂钟时间，不含秒） */
export function toDateTimeLocalValue(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value.slice(0, 16)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** `datetime-local` 值 → ISO 字符串（跨浏览器稳定） */
export function dateTimeLocalToIso(value?: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toISOString()
}

/** {@link toDateTimeLocalValue} 的别名，用于编辑表单回填 */
export function isoToDateTimeLocal(iso?: string | null): string {
  return toDateTimeLocalValue(iso)
}

/**
 * 对长不透明字符串（如哈希后的客户端 IP）生成短指纹。
 * 完整值保留用于详情/导出；列表展示缩写形式。
 */
export function formatIpFingerprint(value?: string | null, maxPlain = 18): string {
  const text = value?.trim()
  if (!text) return '-'
  if (text.length <= maxPlain) return text
  return `${text.slice(0, 10)}...${text.slice(-6)}`
}
