/**
 * ConfigField 行为契约：cents 往返、枚举下限、sensitive 占位、status 文案。
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ConfigField from '../src/components/ConfigField.vue'
import type { AdminSystemConfigFieldDefinition } from '../src/types/system-config'

function mountField(
  item: AdminSystemConfigFieldDefinition,
  value: string,
  extra: { status?: 'idle' | 'saving' | 'saved' | 'error'; primary?: boolean } = {},
) {
  return mount(ConfigField, {
    props: {
      item,
      value,
      status: extra.status ?? 'idle',
      primary: extra.primary,
    },
  })
}

describe('ConfigField', () => {
  it('cents 字段按元展示，change 时 emit 分数字符串', async () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'min_amount',
      label: '最低金额',
      type: 'integer',
      unit: 'cents',
      min: 100,
      max: 100000,
    }
    const wrapper = mountField(item, '1990')
    const input = wrapper.find('input[type="number"]')
    // formatCents 固定两位小数
    expect((input.element as HTMLInputElement).value).toBe('19.90')

    await input.setValue('25.5')
    await input.trigger('change')
    expect(wrapper.emitted('change')?.[0]).toEqual(['min_amount', '2550'])
  })

  it('cents 低于 min 时显示本地错误且不 emit', async () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'price',
      label: '价格',
      type: 'integer',
      unit: 'cents',
      min: 1000, // 10.00 元
    }
    const wrapper = mountField(item, '1500')
    const input = wrapper.find('input[type="number"]')
    // 受控 :value 下 VTU setValue 可能被回写；直接写 DOM 再派发 change
    const el = input.element as HTMLInputElement
    el.value = '5' // 5 元 = 500 分 < min 1000
    await input.trigger('change')
    expect(wrapper.find('.config-local-error').exists()).toBe(true)
    expect(wrapper.find('.config-local-error').text()).toContain('不能小于')
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('枚举至少保留一项：取消最后一项时提示错误', async () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'channels',
      label: '渠道',
      type: 'string',
      enum: ['a', 'b'],
      enumLabels: { a: '甲', b: '乙' },
    }
    const wrapper = mountField(item, 'a')
    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    expect(checkboxes.length).toBe(2)
    // 取消唯一选中的 a
    await checkboxes[0]!.setValue(false)
    await checkboxes[0]!.trigger('change')
    expect(wrapper.find('.config-local-error').text()).toContain('至少保留一项')
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('枚举可增选并 emit 有序逗号串', async () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'channels',
      label: '渠道',
      type: 'string',
      enum: ['a', 'b', 'c'],
    }
    const wrapper = mountField(item, 'a')
    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    await checkboxes[1]!.setValue(true)
    await checkboxes[1]!.trigger('change')
    expect(wrapper.emitted('change')?.[0]).toEqual(['channels', 'a,b'])
  })

  it('sensitive 未配置时 placeholder 为「未配置」', () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'api_key',
      label: '密钥',
      type: 'string',
      sensitive: true,
      configured: false,
    }
    const wrapper = mountField(item, '')
    const input = wrapper.find('input[type="password"]')
    expect(input.attributes('placeholder')).toBe('未配置')
  })

  it('sensitive 已配置时 placeholder 提示留空不修改', () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'api_key',
      label: '密钥',
      type: 'string',
      sensitive: true,
      configured: true,
    }
    const wrapper = mountField(item, '')
    expect(wrapper.find('input[type="password"]').attributes('placeholder')).toContain('已配置')
  })

  it('status=saving/saved/error 显示对应状态文案', () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'x',
      label: 'X',
      type: 'string',
    }
    expect(mountField(item, '1', { status: 'saving' }).find('.config-status').text()).toContain(
      '保存中',
    )
    expect(mountField(item, '1', { status: 'saved' }).find('.config-status').text()).toContain(
      '已保存',
    )
    expect(mountField(item, '1', { status: 'error' }).find('.config-status').text()).toContain(
      '失败',
    )
  })

  it('点击重置 emit reset', async () => {
    const item: AdminSystemConfigFieldDefinition = {
      key: 'k1',
      label: 'K',
      type: 'string',
    }
    const wrapper = mountField(item, 'v')
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('reset')?.[0]).toEqual(['k1'])
  })
})
