import { getStatusClassName, getStatusLabel } from '@/utils/constants';
import type { AssetStatus, ApprovalStatus, RepairStatus, InventoryTaskStatus, InventoryItemStatus } from '@/types';
import { APPROVAL_STATUSES, REPAIR_STATUSES, INVENTORY_TASK_STATUSES, INVENTORY_ITEM_STATUSES } from '@/utils/constants';

type BadgeType = 'asset' | 'approval' | 'repair' | 'inventory-task' | 'inventory-item' | 'inventory' | 'inventoryItem';

interface Props {
  type?: BadgeType;
  status: string;
}

export default function StatusBadge({ type = 'asset', status }: Props) {
  let label = status;
  let className = 'badge-idle';

  const normalizedType = type === 'inventory' ? 'inventory-task' : type === 'inventoryItem' ? 'inventory-item' : type;

  if (normalizedType === 'asset') {
    label = getStatusLabel(status as AssetStatus);
    className = getStatusClassName(status as AssetStatus);
  } else if (normalizedType === 'approval') {
    const item = APPROVAL_STATUSES.find((s) => s.value === status);
    label = item?.label || status;
    className = item?.className || 'badge-idle';
  } else if (normalizedType === 'repair') {
    const item = REPAIR_STATUSES.find((s) => s.value === status);
    label = item?.label || status;
    className = item?.className || 'badge-idle';
  } else if (normalizedType === 'inventory-task') {
    const item = INVENTORY_TASK_STATUSES.find((s) => s.value === status);
    label = item?.label || status;
    className = item?.className || 'badge-idle';
  } else if (normalizedType === 'inventory-item') {
    const item = INVENTORY_ITEM_STATUSES.find((s) => s.value === status);
    label = item?.label || status;
    className = item?.className || 'badge-idle';
  }

  return <span className={`badge ${className}`}>{label}</span>;
}
