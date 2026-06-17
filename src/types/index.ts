export type AssetStatus = 'idle' | 'in_use' | 'repairing' | 'scrapped';
export type AssetCategory = 'computer' | 'monitor' | 'printer' | 'phone' | 'network' | 'other';
export type Department = 'tech' | 'finance' | 'hr' | 'marketing' | 'operations' | 'admin';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type RepairStatus = 'pending' | 'repairing' | 'completed';
export type InventoryTaskStatus = 'pending' | 'in_progress' | 'completed';
export type InventoryItemStatus = 'scanned' | 'missing' | 'surplus';
export type LifecycleType = 'create' | 'borrow' | 'return' | 'repair' | 'scrap';

export interface Asset {
  id: string;
  code: string;
  name: string;
  category: AssetCategory;
  model: string;
  purchaseDate: string;
  value: number;
  location: string;
  department: Department;
  status: AssetStatus;
  currentUser?: string;
  borrowDate?: string;
  qrCodeData: string;
  createdAt: string;
  updatedAt: string;
}

export interface BorrowRequest {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  applicant: string;
  department: Department;
  purpose: string;
  status: ApprovalStatus;
  approver?: string;
  approvalComment?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface ReturnRecord {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  returner: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  statusNote: string;
  acceptor: string;
  createdAt: string;
}

export interface RepairOrder {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  faultDescription: string;
  sendDate: string;
  estimatedCost: number;
  actualCost?: number;
  returnDate?: string;
  repairResult?: string;
  status: RepairStatus;
  createdAt: string;
}

export interface ScrapRequest {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  reason: string;
  disposalMethod: string;
  status: ApprovalStatus;
  applicant: string;
  approver?: string;
  approvalComment?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface InventoryTask {
  id: string;
  name: string;
  scope: 'all' | Department;
  creator: string;
  status: InventoryTaskStatus;
  totalCount: number;
  scannedCount: number;
  surplusCount: number;
  deficitCount: number;
  createdAt: string;
  completedAt?: string;
}

export interface InventoryItem {
  id: string;
  taskId: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  status: InventoryItemStatus;
  remark?: string;
  scannedAt?: string;
}

export interface LifecycleRecord {
  id: string;
  assetId: string;
  type: LifecycleType;
  description: string;
  operator: string;
  createdAt: string;
}

export interface AssetFilter {
  category?: AssetCategory;
  status?: AssetStatus;
  department?: Department;
  location?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

export interface CreateAssetData {
  name: string;
  category: AssetCategory;
  model: string;
  purchaseDate: string;
  value: number;
  location: string;
  department: Department;
}

export interface CreateBorrowData {
  assetId: string;
  applicant: string;
  department: Department;
  purpose: string;
}

export interface CreateReturnData {
  assetId: string;
  returner: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  statusNote: string;
  acceptor: string;
}

export interface CreateRepairData {
  assetId: string;
  faultDescription: string;
  sendDate: string;
  estimatedCost: number;
}

export interface CreateScrapData {
  assetId: string;
  reason: string;
  disposalMethod: string;
  applicant: string;
}

export interface CreateInventoryData {
  name: string;
  scope: 'all' | Department;
  creator: string;
}
