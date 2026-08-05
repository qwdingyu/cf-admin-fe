/**
 * shop/lottery AdminSystemConfigView 共用的纯系统配置页面引擎。
 *
 * 产品负责：分区 id 联合、分组名列表、危险区 UI、API 加载/保存。
 * Kit 负责：分组、分区计数、高级筛选、tab 解析、覆盖率审计。
 */

/** 引擎使用的最小定义结构（ConfigField 项满足此结构）。 */
export type SystemConfigDefinitionLike = {
  key: string
  group?: string
  order?: number
  difficulty?: 'basic' | 'advanced' | string
}

/** 最小分区结构 — 产品负责填充标签/描述。 */
export type SystemConfigSectionLike = {
  id: string
  groups: readonly string[]
  includeDangerZone?: boolean
}

export type SystemConfigGroupedBlock<T> = {
  name: string
  items: T[]
}

/**
 * 按 `group` 对定义分组（为空时使用回退名称），并按 `order` 对每组排序。
 */
export function groupDefinitionsByName<T extends SystemConfigDefinitionLike>(
  definitions: readonly T[],
  fallbackGroupName = '其他',
): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of definitions) {
    const name = item.group || fallbackGroupName
    const bucket = map.get(name)
    if (bucket) bucket.push(item)
    else map.set(name, [item])
  }
  for (const items of map.values()) {
    items.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  }
  return map
}

/**
 * 按分区 id 统计定义项数量（所列分组长度之和）。
 */
export function countSectionItems(
  groupsByName: Map<string, readonly unknown[]>,
  sections: readonly SystemConfigSectionLike[],
): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const section of sections) {
    let n = 0
    for (const group of section.groups) {
      n += groupsByName.get(group)?.length ?? 0
    }
    counts[section.id] = n
  }
  return counts
}

export type BuildActiveGroupedOptions = {
  /**
   * 为 false 时，隐藏 `difficulty === 'advanced'` 的项（lottery 基础模式）。
   * 默认 true = 显示全部（shop）。
   */
  showAdvanced?: boolean
}

/**
 * 为当前激活分区构建有序分组块；丢弃空分组。
 */
export function buildActiveGroupedDefinitions<T extends SystemConfigDefinitionLike>(
  sectionGroups: readonly string[],
  groupsByName: Map<string, readonly T[]>,
  options: BuildActiveGroupedOptions = {},
): SystemConfigGroupedBlock<T>[] {
  const showAdvanced = options.showAdvanced !== false
  return sectionGroups
    .map((name) => {
      const raw = groupsByName.get(name) ?? []
      const items = showAdvanced
        ? [...raw]
        : raw.filter((item) => item.difficulty !== 'advanced')
      return { name, items }
    })
    .filter((group) => group.items.length > 0)
}

/** 统计给定分区分组中高级难度的项数。 */
export function countAdvancedItems<T extends SystemConfigDefinitionLike>(
  sectionGroups: readonly string[],
  groupsByName: Map<string, readonly T[]>,
): number {
  let count = 0
  for (const name of sectionGroups) {
    const items = groupsByName.get(name) ?? []
    count += items.filter((item) => item.difficulty === 'advanced').length
  }
  return count
}

/**
 * 将 `?tab=` 解析为已知分区 id；无效/为空 → defaultId（绝不凭空编造 id）。
 */
export function resolveSystemConfigSectionId<T extends string>(
  raw: unknown,
  validIds: readonly T[],
  defaultId: T,
): T {
  if (typeof raw !== 'string') return defaultId
  const id = raw.trim()
  if ((validIds as readonly string[]).includes(id)) return id as T
  return defaultId
}

export function getSystemConfigSection<T extends SystemConfigSectionLike>(
  sections: readonly T[],
  id: string,
): T {
  const found = sections.find((s) => s.id === id)
  return found ?? sections[0]!
}

/** 按声明顺序展平 section.groups，并去重。 */
export function listedSystemConfigGroups(
  sections: readonly SystemConfigSectionLike[],
): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const section of sections) {
    for (const group of section.groups) {
      if (seen.has(group)) continue
      seen.add(group)
      out.push(group)
    }
  }
  return out
}

export type SystemConfigCoverageAudit = {
  ok: boolean
  unmappedGroups: string[]
  unmappedKeys: string[]
  duplicateGroups: string[]
  extraGroupsInMap: string[]
  sectionKeyCounts: Record<string, number>
  totalKeys: number
}

/**
 * 校验分区映射 ↔ 定义分组覆盖情况（单元/契约测试）。
 * `fallbackGroupName` 必须与 UI 对空 `group` 字段的分组方式一致。
 */
export function auditSystemConfigSectionCoverage(
  definitions: readonly SystemConfigDefinitionLike[],
  sections: readonly SystemConfigSectionLike[],
  fallbackGroupName = '其他',
): SystemConfigCoverageAudit {
  const defGroups = new Set<string>()
  for (const d of definitions) {
    defGroups.add(d.group || fallbackGroupName)
  }

  const groupToSection = new Map<string, string>()
  const duplicateGroups: string[] = []
  for (const section of sections) {
    for (const group of section.groups) {
      if (groupToSection.has(group)) {
        duplicateGroups.push(group)
        continue
      }
      groupToSection.set(group, section.id)
    }
  }

  const unmappedGroups = [...defGroups].filter((g) => !groupToSection.has(g)).sort()
  const extraGroupsInMap = [...groupToSection.keys()].filter((g) => !defGroups.has(g)).sort()

  const unmappedKeys: string[] = []
  const sectionKeyCounts: Record<string, number> = {}
  for (const section of sections) {
    sectionKeyCounts[section.id] = 0
  }
  for (const d of definitions) {
    const g = d.group || fallbackGroupName
    const sectionId = groupToSection.get(g)
    if (!sectionId) {
      unmappedKeys.push(d.key)
      continue
    }
    sectionKeyCounts[sectionId] = (sectionKeyCounts[sectionId] ?? 0) + 1
  }

  return {
    ok:
      unmappedGroups.length === 0
      && unmappedKeys.length === 0
      && duplicateGroups.length === 0
      && extraGroupsInMap.length === 0,
    unmappedGroups,
    unmappedKeys,
    duplicateGroups,
    extraGroupsInMap,
    sectionKeyCounts,
    totalKeys: definitions.length,
  }
}
