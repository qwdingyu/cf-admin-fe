<template>
  <AdminModal v-model="innerVisible" :title="$t('adminLogs.metadataTitle')" max-width="640px">
    <div v-if="log" class="detail-box">
      <div class="detail-section">
        <div class="detail-title">{{ $t('adminLogs.basicInfo') }}</div>
        <div class="detail-row">
          <span class="detail-label">{{ $t('adminLogs.labelAction') }}</span>
          <span class="detail-value">{{ log.action }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">{{ $t('adminLogs.labelTargetType') }}</span>
          <span class="detail-value">{{ log.targetType }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">{{ $t('adminLogs.labelTargetId') }}</span>
          <span class="detail-value">{{ log.targetId }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">{{ $t('adminLogs.labelTime') }}</span>
          <span class="detail-value">{{ formatDate(log.createdAt) }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">{{ $t('adminLogs.labelIpFingerprint') }}</span>
          <span class="detail-value">{{ log.ipHash || '-' }}</span>
        </div>
      </div>
      <div v-if="log.metadata && Object.keys(log.metadata).length > 0" class="detail-section">
        <div class="detail-title">{{ $t('adminLogs.labelMetadata') }}</div>
        <pre class="detail-json">{{ formatMetadata(log.metadata) }}</pre>
      </div>
    </div>
  </AdminModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import AdminModal from './AdminModal.vue'
import { formatDate } from '../utils/datetime'
import { formatMetadata } from '../utils/format-metadata'

export interface AdminLogEntry {
  action: string
  targetType: string
  targetId: string
  createdAt: string
  ipHash?: string | null
  metadata?: Record<string, unknown> | null
}

const props = withDefaults(defineProps<{
  modelValue: boolean
  log: AdminLogEntry | null
}>(), {
  modelValue: false,
  log: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const innerVisible = ref(false)

watch(() => props.modelValue, (val) => {
  innerVisible.value = val
}, { immediate: true })

watch(innerVisible, (val, wasVisible) => {
  if (!val && wasVisible && props.modelValue) {
    emit('update:modelValue', false)
  }
})
</script>

<style scoped>
.detail-box {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.detail-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.detail-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--tg-hint, #9aa4b2);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.55;
}
.detail-label {
  flex-shrink: 0;
  width: 100px;
  color: var(--tg-hint, #9aa4b2);
}
.detail-value {
  color: var(--tg-text, #f0f2f5);
  word-break: break-all;
}
.detail-json {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--r-sm, 6px);
  background: rgba(0, 0, 0, 0.2);
  font-size: 12px;
  line-height: 1.55;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
  color: var(--tg-text, #f0f2f5);
}
</style>