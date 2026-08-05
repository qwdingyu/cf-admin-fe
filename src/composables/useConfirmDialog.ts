/**
 * 确认弹窗状态机：与 `<ConfirmDialog />` 配对使用。
 * 支持可选勾选项与 `requirePhrase` 键入确认。
 */
import { ref, watch } from 'vue'

export type ConfirmOptionDef = {
  key: string
  label: string
  /** 补充说明，显示在 label 下方 */
  hint?: string
  /** 默认是否勾选；默认 false */
  defaultChecked?: boolean
}

export type ConfirmAskOptions = {
  /** 危险操作样式（红按钮），由调用方通过 ConfirmDialog danger prop 控制亦可 */
  danger?: boolean
  /** 可选勾选项，默认全部未勾选；打开弹窗时按 defaultChecked 重置 */
  options?: ConfirmOptionDef[]
  /**
   * 须键入的确认短语（如硬删除的 "DELETE"）。
   * 有值时确认按钮在输入完全匹配前禁用；与服务端 confirm 字面量对齐。
   */
  requirePhrase?: string
}

export type ConfirmResult = {
  confirmed: boolean
  /** key → 是否勾选；取消时各值为 defaultChecked（调用方应以 confirmed 为准） */
  options: Record<string, boolean>
}

export function useConfirmDialog() {
  const confirmVisible = ref(false)
  const confirmMessage = ref('')
  const confirmOptionDefs = ref<ConfirmOptionDef[]>([])
  const confirmOptionValues = ref<Record<string, boolean>>({})
  /** 非空则弹窗要求键入该短语 */
  const confirmRequirePhrase = ref<string | null>(null)
  let confirmCallback: ((result: ConfirmResult) => void) | null = null

  function snapshotOptions(): Record<string, boolean> {
    const out: Record<string, boolean> = {}
    for (const def of confirmOptionDefs.value) {
      out[def.key] = Boolean(confirmOptionValues.value[def.key])
    }
    return out
  }

  function resetOptionValues(defs: ConfirmOptionDef[]) {
    const next: Record<string, boolean> = {}
    for (const def of defs) {
      next[def.key] = def.defaultChecked === true
    }
    confirmOptionValues.value = next
  }

  /**
   * 简单确认：仅返回 boolean（兼容旧调用）。
   * 需要 Checkbox / requirePhrase 时请用 askConfirmWithOptions，或把 options 作为第二参传入。
   */
  function askConfirm(
    message: string,
    options: ConfirmAskOptions = {},
  ): Promise<boolean> {
    return askConfirmWithOptions(message, options).then((r) => r.confirmed)
  }

  function askConfirmWithOptions(
    message: string,
    options: ConfirmAskOptions = {},
  ): Promise<ConfirmResult> {
    confirmCallback?.({ confirmed: false, options: snapshotOptions() })
    confirmMessage.value = message
    const defs = options.options ?? []
    confirmOptionDefs.value = defs
    resetOptionValues(defs)
    confirmRequirePhrase.value =
      typeof options.requirePhrase === 'string' && options.requirePhrase.length > 0
        ? options.requirePhrase
        : null
    confirmVisible.value = true
    return new Promise((resolve) => {
      confirmCallback = (result) => resolve(result)
    })
  }

  function onConfirm() {
    if (!confirmCallback) return
    const callback = confirmCallback
    confirmCallback = null
    callback({ confirmed: true, options: snapshotOptions() })
  }

  function setConfirmOption(key: string, checked: boolean) {
    confirmOptionValues.value = {
      ...confirmOptionValues.value,
      [key]: checked,
    }
  }

  watch(confirmVisible, (visible, wasVisible) => {
    if (wasVisible && !visible && confirmCallback) {
      const callback = confirmCallback
      confirmCallback = null
      callback({ confirmed: false, options: snapshotOptions() })
    }
    if (!visible) {
      confirmRequirePhrase.value = null
    }
  })

  return {
    confirmVisible,
    confirmMessage,
    confirmOptionDefs,
    confirmOptionValues,
    confirmRequirePhrase,
    askConfirm,
    askConfirmWithOptions,
    onConfirm,
    setConfirmOption,
  }
}
