import type { AssetCategory, AssetStatus, Department } from '@/types';

export const ASSET_CATEGORIES: { value: AssetCategory; label: string; prefix: string }[] = [
  { value: 'computer', label: '电脑', prefix: 'PC' },
  { value: 'monitor', label: '显示器', prefix: 'MON' },
  { value: 'printer', label: '打印机', prefix: 'PRT' },
  { value: 'phone', label: '办公电话', prefix: 'PHN' },
  { value: 'network', label: '网络设备', prefix: 'NET' },
  { value: 'other', label: '其他设备', prefix: 'OTH' },
];

export const ASSET_STATUSES: { value: AssetStatus; label: string; className: string }[] = [
  { value: 'idle', label: '闲置', className: 'badge-idle' },
  { value: 'in_use', label: '在用', className: 'badge-in-use' },
  { value: 'repairing', label: '维修中', className: 'badge-repairing' },
  { value: 'scrapped', label: '已报废', className: 'badge-scrapped' },
];

export const DEPARTMENTS: { value: Department; label: string }[] = [
  { value: 'tech', label: '技术部' },
  { value: 'finance', label: '财务部' },
  { value: 'hr', label: '人力资源部' },
  { value: 'marketing', label: '市场部' },
  { value: 'operations', label: '运营部' },
  { value: 'admin', label: '行政部' },
];

export const LOCATIONS = [
  'A栋1F-仓库',
  'A栋2F-办公区',
  'A栋3F-办公区',
  'A栋4F-会议室',
  'B栋1F-数据中心',
  'B栋2F-研发区',
  'B栋3F-测试区',
  'C栋1F-前台',
  'C栋2F-培训室',
];

export const RETURN_CONDITIONS = [
  { value: 'excellent', label: '优秀 - 完好无损' },
  { value: 'good', label: '良好 - 轻微使用痕迹' },
  { value: 'fair', label: '一般 - 外观磨损但功能正常' },
  { value: 'poor', label: '较差 - 需要维修或更换部件' },
];

export const APPROVAL_STATUSES = [
  { value: 'pending', label: '待审批', className: 'badge-pending' },
  { value: 'approved', label: '已批准', className: 'badge-approved' },
  { value: 'rejected', label: '已驳回', className: 'badge-rejected' },
];

export const REPAIR_STATUSES = [
  { value: 'pending', label: '待送修', className: 'badge-pending' },
  { value: 'repairing', label: '维修中', className: 'badge-repairing' },
  { value: 'completed', label: '已完成', className: 'badge-approved' },
];

export const INVENTORY_TASK_STATUSES = [
  { value: 'pending', label: '待开始', className: 'badge-pending' },
  { value: 'in_progress', label: '进行中', className: 'badge-repairing' },
  { value: 'completed', label: '已完成', className: 'badge-approved' },
];

export const INVENTORY_ITEM_STATUSES = [
  { value: 'scanned', label: '已盘点', className: 'badge-approved' },
  { value: 'missing', label: '盘亏', className: 'badge-scrapped' },
  { value: 'surplus', label: '盘盈', className: 'badge-repairing' },
];

export const LIFECYCLE_TYPES = [
  { value: 'create', label: '资产录入' },
  { value: 'borrow', label: '资产领用' },
  { value: 'return', label: '资产归还' },
  { value: 'repair', label: '资产维修' },
  { value: 'scrap', label: '资产报废' },
];

export const getCategoryLabel = (value: AssetCategory) =>
  ASSET_CATEGORIES.find((c) => c.value === value)?.label || value;

export const getCategoryPrefix = (value: AssetCategory) =>
  ASSET_CATEGORIES.find((c) => c.value === value)?.prefix || 'OTH';

export const getStatusLabel = (value: AssetStatus) =>
  ASSET_STATUSES.find((s) => s.value === value)?.label || value;

export const getStatusClassName = (value: AssetStatus) =>
  ASSET_STATUSES.find((s) => s.value === value)?.className || 'badge-idle';

export const getDepartmentLabel = (value: Department) =>
  DEPARTMENTS.find((d) => d.value === value)?.label || value;
