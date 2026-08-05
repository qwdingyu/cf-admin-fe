import { describe, expect, it } from 'vitest'
import {
  auditSystemConfigSectionCoverage,
  buildActiveGroupedDefinitions,
  countAdvancedItems,
  countSectionItems,
  getSystemConfigSection,
  groupDefinitionsByName,
  listedSystemConfigGroups,
  resolveSystemConfigSectionId,
} from '../src/utils/system-config-engine'

const sections = [
  { id: 'general', groups: ['基础信息'] },
  { id: 'ops', groups: ['数据维护'], includeDangerZone: true },
] as const

const defs = [
  { key: 'shop_name', group: '基础信息', order: 2 },
  { key: 'support_email', group: '基础信息', order: 1 },
  { key: 'retention_days', group: '数据维护', order: 1, difficulty: 'advanced' as const },
  { key: 'orphan', group: undefined, order: 1 },
]

describe('按名称分组定义', () => {
  it('按 order 分组并排序', () => {
    const map = groupDefinitionsByName(defs, '其他')
    expect([...map.keys()]).toEqual(['基础信息', '数据维护', '其他'])
    expect(map.get('基础信息')!.map((d) => d.key)).toEqual(['support_email', 'shop_name'])
  })
})

describe('统计区块条目 / 构建激活分组 / 高级项', () => {
  it('统计并过滤高级项', () => {
    const map = groupDefinitionsByName(
      defs.filter((d) => d.group),
      '其他',
    )
    expect(countSectionItems(map, sections)).toEqual({ general: 2, ops: 1 })

    const all = buildActiveGroupedDefinitions(['数据维护'], map, { showAdvanced: true })
    expect(all[0]!.items).toHaveLength(1)

    const basic = buildActiveGroupedDefinitions(['数据维护'], map, { showAdvanced: false })
    expect(basic).toHaveLength(0)

    expect(countAdvancedItems(['数据维护'], map)).toBe(1)
  })
})

describe('区块解析辅助函数', () => {
  it('解析 id 并列出分组', () => {
    const ids = sections.map((s) => s.id)
    expect(resolveSystemConfigSectionId('ops', ids, 'general')).toBe('ops')
    expect(resolveSystemConfigSectionId('nope', ids, 'general')).toBe('general')
    const opsSection = getSystemConfigSection(sections, 'ops') as {
      includeDangerZone?: boolean
    }
    expect(opsSection.includeDangerZone).toBe(true)
    expect(listedSystemConfigGroups(sections)).toEqual(['基础信息', '数据维护'])
  })
})

describe('审计系统配置区块覆盖', () => {
  it('标记未映射分组', () => {
    const audit = auditSystemConfigSectionCoverage(defs, sections, '其他')
    expect(audit.ok).toBe(false)
    expect(audit.unmappedGroups).toContain('其他')
    expect(audit.unmappedKeys).toContain('orphan')
  })

  it('映射覆盖全部时通过', () => {
    const covered = [
      { id: 'general', groups: ['基础信息'] },
      { id: 'ops', groups: ['数据维护'] },
      { id: 'misc', groups: ['其他'] },
    ]
    const audit = auditSystemConfigSectionCoverage(defs, covered, '其他')
    expect(audit.ok).toBe(true)
    expect(audit.sectionKeyCounts).toEqual({ general: 2, ops: 1, misc: 1 })
  })
})
