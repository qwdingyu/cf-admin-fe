/** 剪贴板工具：一键复制；按钮视觉反馈；或成功/失败 toast（管理端列表/详情常用） */

import { useToast, type ToastType } from './useToast'

const FEEDBACK_MS = 1500

/** 写入剪贴板（无 UI 反馈） */
export async function writeClipboardText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Clipboard copy failed')
}

/**
 * 复制到剪贴板，并用全局 toast 提示成功/失败。
 * 与 `copyText`（按钮内 ✅/❌ 反馈）互补：管理端列表/详情更常用 toast。
 *
 * 文案一律由产品传入（i18n），套件不内置默认中英文案。
 *
 * @returns 是否复制成功（调用方可在成功后关弹层等）
 */
export type CopyWithToastOptions = {
  /** 成功 toast 文案（由产品 i18n 提供） */
  successMessage: string
  /** 失败 toast 文案（由产品 i18n 提供） */
  errorMessage: string
  /**
   * 自定义 toast 出口；默认 `useToast().showToast`。
   * 测试或未挂 ToastContainer 的场景可注入。
   */
  showToast?: (message: string, type: ToastType) => void
}

export async function copyWithToast(
  text: string,
  options: CopyWithToastOptions,
): Promise<boolean> {
  const toast = options.showToast ?? useToast().showToast

  try {
    await writeClipboardText(text)
    toast(options.successMessage, 'success')
    return true
  } catch {
    toast(options.errorMessage, 'error')
    return false
  }
}

/** 复制文本，更新触发按钮的文字反馈（前台交付明细等） */
export function copyText(text: string, e: Event) {
  writeClipboardText(text).then(() => {
    feedback(e, '✅')
  }).catch(() => {
    feedback(e, '❌')
  })
}

function feedback(e: Event, icon: string) {
  const btn = e.currentTarget as HTMLButtonElement
  const original = btn.textContent
  btn.textContent = icon
  setTimeout(() => { btn.textContent = original }, FEEDBACK_MS)
}
