/**
 * kit 组件所需的最小 i18n 消息集。
 * 宿主应用应将它们深度合并到本地化消息中，使批量复制的
 * 管理端不缺 `pagination.*` / `confirm.*` / ConfigField 键。
 *
 * 产品专属菜单（`adminLayout.menu*`）保留在产品侧。
 */

export type AdminKitLocale = 'zh-CN' | 'en'

/** 与 vue-i18n `messages` 兼容的嵌套消息树 */
export type AdminKitMessageTree = {
  pagination: Record<string, string>
  confirm: Record<string, string>
  adminModal: Record<string, string>
  adminConfigField: Record<string, string>
  adminLayout: Record<string, string>
  adminLogs: Record<string, string>
  adminConfig: Record<string, string>
}

export const adminKitMessagesZhCN: AdminKitMessageTree = {
  pagination: {
    listLabel: '分页',
    total: '共 {total} 条',
    perPage: '每页',
    perPageUnit: '条',
    prev: '上一页',
    next: '下一页',
    prevLabel: '上一页',
    nextLabel: '下一页',
    page: '第 {page} 页',
    pageOf: '{page} / {total}',
    jumpTo: '跳至',
    jumpPage: '页',
    jump: '跳转',
    jumpLabel: '页码',
  },
  confirm: {
    confirm: '确认',
    cancel: '取消',
    delete: '删除选项',
    requirePhrase: '请键入 {phrase} 以确认',
  },
  adminModal: {
    title: '对话框',
    close: '关闭',
  },
  adminConfigField: {
    reset: '重置',
    saving: '保存中…',
    range: '范围 {min} ~ {max}',
    yuanUnit: '元',
    hint: '按元编辑，入库为分',
    override: '已配置，留空不修改',
    notConfigured: '未配置',
    enumEmptyHint: '至少保留一项',
    unlimited: '不限',
    placeholder: '请输入有效金额',
    minError: '不能小于 {min}',
    maxError: '不能大于 {max}',
  },
  adminLayout: {
    logout: '退出',
    toggleSidebar: '菜单',
    admin: '管理员',
    title: '管理后台',
    loggedOut: '已退出登录',
  },
  adminLogs: {
    title: '操作日志',
    search: '搜索操作类型',
    targetSearch: '搜索目标类型',
    targetSearchPlaceholder: '搜索目标',
    searchBtn: '查询',
    clearing: '清除中…',
    clearAll: '清除全部日志',
    allLogs: '全部日志',
    clearFilters: '清空筛选条件',
    reload: '重新加载',
    selectedCount: '当前页已选 {count} 条日志',
    clearSelection: '清空选择',
    copySelected: '复制已选',
    exportSelectedCsv: '导出已选 CSV',
    batchDelete: '批量删除（{count}）',
    deleting: '删除中…',
    colTime: '时间',
    colOperator: '操作人',
    colAction: '操作类型',
    colTarget: '目标类型',
    colTargetId: '目标标识',
    colIpFingerprint: 'IP 标识',
    colMetadata: '元数据',
    colDetail: '详情',
    noData: '暂无日志',
    viewMetadata: '查看',
    tableScrollArea: '日志表格滚动区域',
    tableLabel: '管理日志列表',
    selectAllPage: '选择当前页日志',
    selectRow: '选择日志 {log}',
    metadataTitle: '日志详情',
    basicInfo: '基本信息',
    labelAction: '操作',
    labelTargetType: '目标类型',
    labelTargetId: '目标 ID',
    labelTime: '时间',
    labelIpFingerprint: 'IP 标识（哈希）',
    labelMetadata: '元数据',
    presetOrder: '订单处理',
    presetOrderDesc: '付款确认、取消、补偿备注',
    presetStock: '库存维护',
    presetStockDesc: '导入、启停、批量禁用卡密',
    presetProduct: '商品调整',
    presetProductDesc: '创建、更新、删除商品',
    presetCleanup: '系统清理',
    presetCleanupDesc: '过期订单和锁定库存清理',
    confirmClearAll: '确认清除全部操作日志？此操作不可撤销。',
    exportSelectedSuccess: '已导出 {count} 条日志',
    batchDeleteConfirm: '确认删除选中的 {count} 条日志？',
    batchDeleteSuccess: '已删除 {count} 条日志',
    batchDeleteFailed: '批量删除日志失败',
    copySelectedSuccess: '已复制 {count} 条日志',
    copySelectedFailed: '复制失败，请手动查看或导出 CSV',
  },
  adminConfig: {
    title: '系统配置',
    refresh: '刷新',
    reload: '重新加载',
    search: '搜索配置项',
    colKey: '配置项',
    colValue: '值',
    colAction: '操作',
    actionEdit: '编辑',
    save: '保存',
    saved: '保存成功',
    saveFailed: '保存失败',
    noData: '暂无配置',
    sectionTabsLabel: '系统配置分区',
    itemCount: '{count} 项',
    loadFailed: '加载系统配置失败',
    notSynced: '，但当前页面未能刷新前台配置；重新加载页面后可同步',
    resetConfirm: '确认重置 {key} 为默认值？',
    resetFailed: '重置失败',
    resetSuccess: '已重置',
    clearing: '清除中…',
  },
}

export const adminKitMessagesEn: AdminKitMessageTree = {
  pagination: {
    listLabel: 'Pagination',
    total: '{total} total',
    perPage: 'Per page',
    perPageUnit: '',
    prev: 'Prev',
    next: 'Next',
    prevLabel: 'Previous page',
    nextLabel: 'Next page',
    page: 'Page {page}',
    pageOf: '{page} / {total}',
    jumpTo: 'Go to',
    jumpPage: '',
    jump: 'Go',
    jumpLabel: 'Page number',
  },
  confirm: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    delete: 'Delete options',
    requirePhrase: 'Type {phrase} to confirm',
  },
  adminModal: {
    title: 'Dialog',
    close: 'Close',
  },
  adminConfigField: {
    reset: 'Reset',
    saving: 'Saving…',
    range: 'Range {min} ~ {max}',
    yuanUnit: 'CNY',
    hint: 'Edit in yuan; stored as cents',
    override: 'Configured — leave blank to keep',
    notConfigured: 'Not configured',
    enumEmptyHint: 'Keep at least one option',
    unlimited: 'Unlimited',
    placeholder: 'Enter a valid amount',
    minError: 'Must be ≥ {min}',
    maxError: 'Must be ≤ {max}',
  },
  adminLayout: {
    logout: 'Log out',
    toggleSidebar: 'Menu',
    admin: 'Admin',
    title: 'Admin',
    loggedOut: 'Signed out',
  },
  adminLogs: {
    title: 'Audit Logs',
    search: 'Search action type',
    targetSearch: 'Search target type',
    targetSearchPlaceholder: 'Search target',
    searchBtn: 'Search',
    clearing: 'Clearing…',
    clearAll: 'Clear all logs',
    allLogs: 'All logs',
    clearFilters: 'Clear filters',
    reload: 'Reload',
    selectedCount: '{count} logs selected',
    clearSelection: 'Clear selection',
    copySelected: 'Copy selected',
    exportSelectedCsv: 'Export CSV',
    batchDelete: 'Batch delete ({count})',
    deleting: 'Deleting…',
    colTime: 'Time',
    colOperator: 'Operator',
    colAction: 'Action',
    colTarget: 'Target type',
    colTargetId: 'Target ID',
    colIpFingerprint: 'IP fingerprint',
    colMetadata: 'Metadata',
    colDetail: 'Details',
    noData: 'No logs',
    viewMetadata: 'View',
    tableScrollArea: 'Log table scroll area',
    tableLabel: 'Audit log list',
    selectAllPage: 'Select all on this page',
    selectRow: 'Select log {log}',
    metadataTitle: 'Log details',
    basicInfo: 'Basic info',
    labelAction: 'Action',
    labelTargetType: 'Target type',
    labelTargetId: 'Target ID',
    labelTime: 'Time',
    labelIpFingerprint: 'IP fingerprint (hash)',
    labelMetadata: 'Metadata',
    presetOrder: 'Order Processing',
    presetOrderDesc: 'Payment confirmation, cancellation, compensation notes',
    presetStock: 'Stock Management',
    presetStockDesc: 'Import, enable/disable, batch disable cards',
    presetProduct: 'Product Adjustment',
    presetProductDesc: 'Create, update, delete products',
    presetCleanup: 'System Cleanup',
    presetCleanupDesc: 'Clean expired orders and locked stock',
    confirmClearAll: 'Confirm clearing all logs? This action is irreversible.',
    exportSelectedSuccess: 'Exported {count} logs',
    batchDeleteConfirm: 'Confirm deleting {count} selected logs?',
    batchDeleteSuccess: 'Deleted {count} logs',
    batchDeleteFailed: 'Batch delete failed',
    copySelectedSuccess: 'Copied {count} logs',
    copySelectedFailed: 'Copy failed, please view or export CSV instead',
  },
  adminConfig: {
    title: 'System Config',
    refresh: 'Refresh',
    reload: 'Reload',
    search: 'Search config items',
    colKey: 'Key',
    colValue: 'Value',
    colAction: 'Action',
    actionEdit: 'Edit',
    save: 'Save',
    saved: 'Saved',
    saveFailed: 'Save failed',
    noData: 'No configuration',
    sectionTabsLabel: 'Config sections',
    itemCount: '{count} items',
    loadFailed: 'Failed to load system config',
    notSynced:
      ', but the public config could not be refreshed on this page. Reload the page to sync.',
    resetConfirm: 'Confirm reset {key} to default?',
    resetFailed: 'Reset failed',
    resetSuccess: 'Reset successfully',
    clearing: 'Clearing…',
  },
}

export const adminKitMessages: Record<AdminKitLocale, AdminKitMessageTree> = {
  'zh-CN': adminKitMessagesZhCN,
  en: adminKitMessagesEn,
}

/**
 * 将 kit 消息浅合并到已有的本地化容器中（仅当反转顺序时宿主才在冲突中获胜
 * — 默认：kit 填补空缺，宿主覆盖）。
 */
export function mergeAdminKitMessages<T extends Record<string, unknown>>(
  host: T,
  locale: AdminKitLocale = 'zh-CN',
): T & AdminKitMessageTree {
  const kit = adminKitMessages[locale]
  const out = { ...host } as T & AdminKitMessageTree
  for (const section of Object.keys(kit) as (keyof AdminKitMessageTree)[]) {
    const hostSection = (host[section as string] as Record<string, string> | undefined) ?? {}
    ;(out as Record<string, unknown>)[section] = { ...kit[section], ...hostSection }
  }
  return out
}
