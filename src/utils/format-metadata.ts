/**
 * 格式化元数据为可读的 JSON 字符串。
 * 用于日志详情等场景展示结构化数据。
 */
export function formatMetadata(metadata: Record<string, unknown>): string {
  try {
    return JSON.stringify(metadata, null, 2)
  } catch {
    return String(metadata)
  }
}