<template>
  <AdminModal v-model="innerVisible" :title="$t('confirm.confirm')" max-width="460px" hide-actions>
    <p class="confirm-message">{{ message }}</p>
    <div v-if="options.length > 0" class="confirm-options" role="group" :aria-label="$t('confirm.delete')">
      <label
        v-for="opt in options"
        :key="opt.key"
        class="confirm-option"
      >
        <input
          type="checkbox"
          :checked="Boolean(optionValues[opt.key])"
          :disabled="loading"
          @change="onOptionChange(opt.key, ($event.target as HTMLInputElement).checked)"
        />
        <span class="confirm-option-body">
          <span class="confirm-option-label">{{ opt.label }}</span>
          <span v-if="opt.hint" class="confirm-option-hint">{{ opt.hint }}</span>
        </span>
      </label>
    </div>
    <div v-if="requirePhrase" class="confirm-phrase">
      <label class="confirm-phrase-label" for="confirm-phrase-input">
        {{ $t('confirm.requirePhrase', { phrase: requirePhrase }) }}
      </label>
      <input
        id="confirm-phrase-input"
        ref="phraseInputEl"
        v-model="phraseInput"
        type="text"
        class="confirm-phrase-input"
        autocomplete="off"
        spellcheck="false"
        :disabled="loading"
        :placeholder="requirePhrase"
        @keydown.enter.prevent="handleConfirm"
      />
    </div>
    <template #actions>
      <button type="button" class="btn btn-ghost" :disabled="loading" @click="handleClose">{{ $t('confirm.cancel') }}</button>
      <button
        class="btn"
        type="button"
        :class="danger ? 'btn-danger' : 'btn-primary'"
        :disabled="loading || !phraseOk"
        @click="handleConfirm"
      >
        {{ $t('confirm.confirm') }}
      </button>
    </template>
  </AdminModal>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AdminModal from './AdminModal.vue'
import type { ConfirmOptionDef } from '../composables/useConfirmDialog'

const props = withDefaults(defineProps<{
  modelValue: boolean
  message: string
  loading?: boolean
  danger?: boolean
  /** 可选勾选项定义；无则退化为纯确认框 */
  options?: ConfirmOptionDef[]
  /** key → 是否勾选（由 useConfirmDialog 托管） */
  optionValues?: Record<string, boolean>
  /** 须完全匹配的确认短语；空则不要求键入 */
  requirePhrase?: string | null
}>(), {
  loading: false,
  danger: false,
  options: () => [],
  optionValues: () => ({}),
  requirePhrase: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  'update:option': [key: string, checked: boolean]
}>()

const innerVisible = ref(false)
const phraseInput = ref('')
const phraseInputEl = ref<HTMLInputElement | null>(null)

const phraseOk = computed(() => {
  const need = props.requirePhrase
  if (!need) return true
  return phraseInput.value === need
})

watch(() => props.modelValue, (val) => {
  innerVisible.value = val
  if (val) {
    phraseInput.value = ''
    if (props.requirePhrase) {
      nextTick(() => phraseInputEl.value?.focus())
    }
  }
}, { immediate: true })
watch(innerVisible, (val, wasVisible) => {
  if (!val && wasVisible && props.modelValue) emit('update:modelValue', false)
})

function close() {
  emit('update:modelValue', false)
}

function handleClose() {
  close()
}

function handleConfirm() {
  if (!innerVisible.value || props.loading || !phraseOk.value) return
  emit('confirm')
  close()
}

function onOptionChange(key: string, checked: boolean) {
  emit('update:option', key, checked)
}
</script>

<style scoped>
.confirm-message {
  font-size: 14px;
  line-height: 1.65;
  /* 支持 askConfirm(`...\n\n...`) 多段说明；否则 HTML 会把换行压成空格 */
  white-space: pre-line;
  color: var(--tg-text, #f0f2f5);
}

/* 选项区：与弹窗同属暗色表面体系，用 elevated surface 分层，禁止浅色底板 */
.confirm-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 6px;
  padding: 6px;
  border-radius: var(--r-md, 8px);
  background: var(--surface-2, rgba(255, 255, 255, 0.07));
  border: 1px solid var(--border, rgba(255, 255, 255, 0.1));
}

.confirm-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  line-height: 1.45;
  color: var(--tg-text);
  padding: 10px;
  border-radius: var(--r-sm, 6px);
  transition: background-color var(--duration-fast, 150ms) var(--ease-out, ease);
}

.confirm-option:hover {
  background: var(--surface-hover, rgba(255, 255, 255, 0.1));
}

.confirm-option input {
  margin-top: 2px;
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  padding: 0;
  border: none;
  background: transparent;
  accent-color: var(--admin-accent, #f59e0b);
}

.confirm-option-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.confirm-option-label {
  font-weight: 600;
  font-size: 13px;
  color: var(--tg-text);
  letter-spacing: 0.01em;
}

.confirm-option-hint {
  font-size: 12px;
  color: var(--tg-hint);
  line-height: 1.5;
  opacity: 0.95;
}

/* 确认短语输入 */
.confirm-phrase {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.confirm-phrase-label {
  font-size: 13px;
  color: var(--tg-hint, #9aa4b2);
  line-height: 1.45;
}
.confirm-phrase-input {
  box-sizing: border-box;
  height: 36px;
  padding: 0 10px;
  border-radius: var(--r-md, 8px);
  border: 1px solid var(--border, rgba(255, 255, 255, 0.15));
  background: var(--tg-secondary-bg, #151b28);
  color: var(--tg-text, #f0f2f5);
  font-size: 14px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.04em;
}
.confirm-phrase-input:focus {
  outline: 2px solid rgba(239, 68, 68, 0.45);
  outline-offset: 1px;
}
</style>
