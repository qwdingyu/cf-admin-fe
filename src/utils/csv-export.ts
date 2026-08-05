/**
 * CSV 下载，针对电子表格客户端做了公式注入防护。
 * 语义与后端服务端导出 CSV 的产品实现保持一致。
 */

/** 转义单个单元格：加引号 + 内部双引号加倍；中和开头的公式字符。 */
export function safeCsvCell(value: unknown): string {
  const text = String(value ?? '')
  const escaped = text.replace(/"/g, '""')
  // Excel/Sheets 将 = + - @（以及 tab/换行）视为公式起始字符。
  return /^[=+\-@\t\n]/.test(escaped) ? `"\t${escaped}"` : `"${escaped}"`
}

/** 通过临时 object URL 下载 UTF-8 BOM 的 CSV。 */
export function downloadCsv(filename: string, rows: string[][]): void {
  if (typeof document === 'undefined') return
  const content = `\uFEFF${rows.map((row) => row.map(safeCsvCell).join(',')).join('\n')}`
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
