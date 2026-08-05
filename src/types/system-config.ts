/**
 * 供 Admin ConfigField UI 共用的系统配置字段定义。
 * 是 shop + lottery 结构的超集（enum / difficulty 可选）。
 */
export type AdminConfigFieldType = 'string' | 'boolean' | 'integer'

export type AdminConfigFieldUnit = 'cents' | 'count'

export interface AdminSystemConfigFieldDefinition {
  key: string
  label: string
  description?: string
  type: AdminConfigFieldType
  /** 整数存储单位：cents → 在 UI 中按主货币单位编辑 */
  unit?: AdminConfigFieldUnit
  sensitive?: boolean
  configured?: boolean
  defaultValue?: string
  min?: number
  max?: number
  maxLength?: number
  effect?: string
  group?: string
  order?: number
  scope?: 'public' | 'admin'
  difficulty?: 'basic' | 'advanced'
  /** 多选枚举（以逗号分隔的字符串存储） */
  enum?: string[]
  enumLabels?: Record<string, string>
}

/**
 * shop/lottery 历史使用的产品别名（`AdminSystemConfigDefinition`）。
 * 在领域类型的再导出中优先使用此名称，便于无缝对齐。
 */
export type AdminSystemConfigDefinition = AdminSystemConfigFieldDefinition

export type ConfigFieldStatus = 'idle' | 'saving' | 'saved' | 'error'
