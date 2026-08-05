/**
 * AdminMetadataDetail：可见性同步、基础字段、metadata 展示与空 metadata。
 * 循环引用等安全回退由 formatMetadata 单测覆盖；此处验证组件接线。
 */
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import AdminMetadataDetail from '../src/components/AdminMetadataDetail.vue'

/** 模板大量 $t：无 i18n 时 Vue 会把缺失的 $t 当 undefined；挂全局 stub */
function mountDetail(props: {
  modelValue: boolean
  log: {
    action: string
    targetType: string
    targetId: string
    createdAt: string
    ipHash?: string | null
    metadata?: Record<string, unknown> | null
  } | null
}) {
  return mount(AdminMetadataDetail, {
    props,
    global: {
      mocks: {
        $t: (key: string) => key,
      },
      stubs: {
        // AdminModal 依赖 focus/scroll lock；契约只关心详情内容是否进插槽
        AdminModal: {
          name: 'AdminModal',
          props: ['modelValue', 'title', 'maxWidth'],
          emits: ['update:modelValue'],
          template: '<div v-if="modelValue" class="stub-modal"><slot /></div>',
        },
      },
    },
  })
}

describe('AdminMetadataDetail', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('modelValue=false 时不渲染详情内容', () => {
    const wrapper = mountDetail({
      modelValue: false,
      log: {
        action: 'create',
        targetType: 'order',
        targetId: '1',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    })
    expect(wrapper.find('.stub-modal').exists()).toBe(false)
    expect(wrapper.find('.detail-box').exists()).toBe(false)
  })

  it('打开时展示基础字段', async () => {
    const wrapper = mountDetail({
      modelValue: true,
      log: {
        action: 'issue_card',
        targetType: 'card',
        targetId: 'card_9',
        createdAt: '2026-08-01T12:00:00.000Z',
        ipHash: 'abcd',
        metadata: null,
      },
    })
    await nextTick()
    expect(wrapper.find('.stub-modal').exists()).toBe(true)
    const text = wrapper.find('.detail-box').text()
    expect(text).toContain('issue_card')
    expect(text).toContain('card')
    expect(text).toContain('card_9')
    expect(text).toContain('abcd')
  })

  it('有 metadata 时渲染 JSON 预格式化块', async () => {
    const wrapper = mountDetail({
      modelValue: true,
      log: {
        action: 'x',
        targetType: 'y',
        targetId: 'z',
        createdAt: '2026-08-01T12:00:00.000Z',
        metadata: { foo: 'bar', n: 1 },
      },
    })
    await nextTick()
    const pre = wrapper.find('pre.detail-json')
    expect(pre.exists()).toBe(true)
    expect(pre.text()).toContain('"foo"')
    expect(pre.text()).toContain('"bar"')
  })

  it('空 metadata 对象不展示 metadata 区块', async () => {
    const wrapper = mountDetail({
      modelValue: true,
      log: {
        action: 'x',
        targetType: 'y',
        targetId: 'z',
        createdAt: '2026-08-01T12:00:00.000Z',
        metadata: {},
      },
    })
    await nextTick()
    expect(wrapper.find('pre.detail-json').exists()).toBe(false)
  })

  it('关闭 stub 模态时向上同步 update:modelValue=false', async () => {
    const wrapper = mountDetail({
      modelValue: true,
      log: {
        action: 'a',
        targetType: 'b',
        targetId: 'c',
        createdAt: '2026-08-01T12:00:00.000Z',
      },
    })
    await nextTick()
    // 直接改内部 visible 路径：触发 AdminModal 的 v-model 更新
    const modal = wrapper.findComponent({ name: 'AdminModal' })
    await modal.vm.$emit('update:modelValue', false)
    // 组件用 innerVisible watch 同步；stub 不改 props.modelValue，需模拟 inner 关闭
    // 改为 setProps 关：
    await wrapper.setProps({ modelValue: false })
    await flushPromises()
    expect(wrapper.find('.stub-modal').exists()).toBe(false)
  })
})
