import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Asset,
  BorrowRequest,
  ReturnRecord,
  RepairOrder,
  ScrapRequest,
  InventoryTask,
  InventoryItem,
  LifecycleRecord,
  AssetFilter,
  CreateAssetData,
  CreateBorrowData,
  CreateReturnData,
  CreateRepairData,
  CreateScrapData,
  CreateInventoryData,
} from '@/types';
import {
  generateMockAssets,
  generateMockBorrowRequests,
  generateMockReturnRecords,
  generateMockRepairOrders,
  generateMockScrapRequests,
  generateMockInventoryTasks,
  generateMockInventoryItems,
  generateMockLifecycleRecords,
} from '@/services/mockData';
import { generateId, generateAssetCode } from '@/utils/helpers';

interface AppState {
  assets: Asset[];
  borrowRequests: BorrowRequest[];
  returnRecords: ReturnRecord[];
  repairOrders: RepairOrder[];
  scrapRequests: ScrapRequest[];
  inventoryTasks: InventoryTask[];
  inventoryItems: Record<string, InventoryItem[]>;
  lifecycleRecords: Record<string, LifecycleRecord[]>;
  initialized: boolean;

  initMockData: () => void;

  getAssets: (filter?: AssetFilter) => Asset[];
  getAssetById: (id: string) => Asset | undefined;
  getAssetByCode: (code: string) => Asset | undefined;
  createAsset: (data: CreateAssetData) => Asset;
  updateAsset: (id: string, data: Partial<Asset>) => Asset | undefined;
  deleteAsset: (id: string) => void;

  getBorrowRequests: () => BorrowRequest[];
  createBorrowRequest: (data: CreateBorrowData) => BorrowRequest;
  approveBorrowRequest: (id: string, approved: boolean, comment: string) => void;

  getReturnRecords: () => ReturnRecord[];
  createReturnRecord: (data: CreateReturnData) => ReturnRecord;

  getRepairOrders: () => RepairOrder[];
  createRepairOrder: (data: CreateRepairData) => RepairOrder;
  updateRepairOrder: (id: string, data: Partial<RepairOrder>) => RepairOrder | undefined;

  getScrapRequests: () => ScrapRequest[];
  createScrapRequest: (data: CreateScrapData) => ScrapRequest;
  approveScrapRequest: (id: string, approved: boolean, comment: string) => void;

  getInventoryTasks: () => InventoryTask[];
  getInventoryItems: (taskId: string) => InventoryItem[];
  createInventoryTask: (data: CreateInventoryData) => InventoryTask;
  scanAsset: (taskId: string, assetCode: string, remark?: string) => InventoryItem | null;
  markMissing: (taskId: string, assetId: string, remark?: string) => void;
  completeInventoryTask: (taskId: string) => void;

  getLifecycleRecords: (assetId: string) => LifecycleRecord[];
  addLifecycleRecord: (assetId: string, type: LifecycleRecord['type'], description: string, operator: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      assets: [],
      borrowRequests: [],
      returnRecords: [],
      repairOrders: [],
      scrapRequests: [],
      inventoryTasks: [],
      inventoryItems: {},
      lifecycleRecords: {},
      initialized: false,

      initMockData: () => {
        if (get().initialized) return;
        const assets = generateMockAssets();
        set({
          assets,
          borrowRequests: generateMockBorrowRequests(assets),
          returnRecords: generateMockReturnRecords(assets),
          repairOrders: generateMockRepairOrders(assets),
          scrapRequests: generateMockScrapRequests(assets),
          inventoryTasks: generateMockInventoryTasks(assets),
          inventoryItems: {
            'inventory-1': generateMockInventoryItems('inventory-1', assets),
            'inventory-2': generateMockInventoryItems('inventory-2', assets),
          },
          initialized: true,
        });
      },

      getAssets: (filter) => {
        let result = [...get().assets];
        if (!filter) return result;
        if (filter.category) result = result.filter((a) => a.category === filter.category);
        if (filter.status) result = result.filter((a) => a.status === filter.status);
        if (filter.department) result = result.filter((a) => a.department === filter.department);
        if (filter.location) result = result.filter((a) => a.location === filter.location);
        if (filter.keyword) {
          const kw = filter.keyword.toLowerCase();
          result = result.filter(
            (a) =>
              a.name.toLowerCase().includes(kw) ||
              a.code.toLowerCase().includes(kw) ||
              a.model.toLowerCase().includes(kw)
          );
        }
        if (filter.startDate) {
          result = result.filter((a) => a.purchaseDate >= filter.startDate!);
        }
        if (filter.endDate) {
          result = result.filter((a) => a.purchaseDate <= filter.endDate!);
        }
        return result;
      },

      getAssetById: (id) => get().assets.find((a) => a.id === id),

      getAssetByCode: (code) => get().assets.find((a) => a.code === code),

      createAsset: (data) => {
        const { assets } = get();
        const code = generateAssetCode(data.category, assets.map((a) => a.code));
        const now = new Date().toISOString();
        const newAsset: Asset = {
          id: generateId(),
          code,
          ...data,
          status: 'idle',
          qrCodeData: code,
          createdAt: now,
          updatedAt: now,
        };
        set({ assets: [...assets, newAsset] });
        get().addLifecycleRecord(newAsset.id, 'create', '资产录入系统，完成初始登记', '资产管理员');
        return newAsset;
      },

      updateAsset: (id, data) => {
        const { assets } = get();
        const idx = assets.findIndex((a) => a.id === id);
        if (idx === -1) return undefined;
        const updated = { ...assets[idx], ...data, updatedAt: new Date().toISOString() };
        set({ assets: assets.map((a) => (a.id === id ? updated : a)) });
        return updated;
      },

      deleteAsset: (id) => {
        set({ assets: get().assets.filter((a) => a.id !== id) });
      },

      getBorrowRequests: () => get().borrowRequests,

      createBorrowRequest: (data) => {
        const asset = get().getAssetById(data.assetId);
        const request: BorrowRequest = {
          id: generateId(),
          assetId: data.assetId,
          assetCode: asset?.code || '',
          assetName: asset?.name || '',
          status: 'pending',
          createdAt: new Date().toISOString(),
          ...data,
        };
        set({ borrowRequests: [...get().borrowRequests, request] });
        return request;
      },

      approveBorrowRequest: (id, approved, comment) => {
        const now = new Date().toISOString();
        const newStatus = approved ? 'approved' : 'rejected';
        const requests = get().borrowRequests.map((r) => {
          if (r.id !== id) return r;
          return {
            ...r,
            status: newStatus as 'approved' | 'rejected',
            approver: '部门审批人',
            approvalComment: comment,
            approvedAt: now,
          };
        });
        set({ borrowRequests: requests });

        if (approved) {
          const request = get().borrowRequests.find((r) => r.id === id);
          if (request) {
            get().updateAsset(request.assetId, {
              status: 'in_use',
              currentUser: request.applicant,
              borrowDate: new Date().toISOString().split('T')[0],
            });
            get().addLifecycleRecord(
              request.assetId,
              'borrow',
              `${request.applicant} 领用该设备，用途：${request.purpose}`,
              request.applicant
            );
          }
        }
      },

      getReturnRecords: () => get().returnRecords,

      createReturnRecord: (data) => {
        const asset = get().getAssetById(data.assetId);
        const record: ReturnRecord = {
          id: generateId(),
          assetId: data.assetId,
          assetCode: asset?.code || '',
          assetName: asset?.name || '',
          createdAt: new Date().toISOString(),
          ...data,
        };
        set({ returnRecords: [...get().returnRecords, record] });

        get().updateAsset(data.assetId, {
          status: 'idle',
          currentUser: undefined,
          borrowDate: undefined,
        });
        get().addLifecycleRecord(
          data.assetId,
          'return',
          `设备归还，状态：${data.condition}，说明：${data.statusNote}`,
          data.acceptor
        );
        return record;
      },

      getRepairOrders: () => get().repairOrders,

      createRepairOrder: (data) => {
        const asset = get().getAssetById(data.assetId);
        const order: RepairOrder = {
          id: generateId(),
          assetId: data.assetId,
          assetCode: asset?.code || '',
          assetName: asset?.name || '',
          status: 'repairing',
          createdAt: new Date().toISOString(),
          ...data,
        };
        set({ repairOrders: [...get().repairOrders, order] });
        get().updateAsset(data.assetId, { status: 'repairing' });
        get().addLifecycleRecord(
          data.assetId,
          'repair',
          `送修，故障：${data.faultDescription}`,
          '资产管理员'
        );
        return order;
      },

      updateRepairOrder: (id, data) => {
        const { repairOrders } = get();
        const idx = repairOrders.findIndex((o) => o.id === id);
        if (idx === -1) return undefined;
        const order = repairOrders[idx];
        const updated = { ...order, ...data };
        set({ repairOrders: repairOrders.map((o) => (o.id === id ? updated : o)) });

        if (data.status === 'completed') {
          get().updateAsset(order.assetId, { status: 'idle' });
          get().addLifecycleRecord(
            order.assetId,
            'repair',
            `维修完成，结果：${data.repairResult || '已修复'}`,
            '资产管理员'
          );
        }
        return updated;
      },

      getScrapRequests: () => get().scrapRequests,

      createScrapRequest: (data) => {
        const asset = get().getAssetById(data.assetId);
        const request: ScrapRequest = {
          id: generateId(),
          assetId: data.assetId,
          assetCode: asset?.code || '',
          assetName: asset?.name || '',
          status: 'pending',
          createdAt: new Date().toISOString(),
          ...data,
        };
        set({ scrapRequests: [...get().scrapRequests, request] });
        return request;
      },

      approveScrapRequest: (id, approved, comment) => {
        const now = new Date().toISOString();
        const newStatus = approved ? 'approved' : 'rejected';
        const requests = get().scrapRequests.map((r) =>
          r.id === id
            ? {
                ...r,
                status: newStatus as 'approved' | 'rejected',
                approver: '审批人',
                approvalComment: comment,
                approvedAt: now,
              }
            : r
        );
        set({ scrapRequests: requests });

        if (approved) {
          const request = get().scrapRequests.find((r) => r.id === id);
          if (request) {
            get().updateAsset(request.assetId, { status: 'scrapped' });
            get().addLifecycleRecord(
              request.assetId,
              'scrap',
              `报废，原因：${request.reason}，处置方式：${request.disposalMethod}`,
              '审批人'
            );
          }
        }
      },

      getInventoryTasks: () => get().inventoryTasks,

      getInventoryItems: (taskId) => get().inventoryItems[taskId] || [],

      createInventoryTask: (data) => {
        const { assets } = get();
        const scopeAssets =
          data.scope === 'all' ? assets : assets.filter((a) => a.department === data.scope);
        const taskId = generateId();
        const items: InventoryItem[] = scopeAssets.map((a) => ({
          id: generateId(),
          taskId,
          assetId: a.id,
          assetCode: a.code,
          assetName: a.name,
          status: 'missing',
        }));
        const task: InventoryTask = {
          id: taskId,
          name: data.name,
          scope: data.scope,
          creator: data.creator,
          status: 'in_progress',
          totalCount: items.length,
          scannedCount: 0,
          surplusCount: 0,
          deficitCount: 0,
          createdAt: new Date().toISOString(),
        };
        set({
          inventoryTasks: [...get().inventoryTasks, task],
          inventoryItems: { ...get().inventoryItems, [taskId]: items },
        });
        return task;
      },

      scanAsset: (taskId, assetCode, remark) => {
        const task = get().inventoryTasks.find((t) => t.id === taskId);
        if (task?.status === 'completed') return null;

        const items = [...get().inventoryItems[taskId]];
        const idx = items.findIndex((i) => i.assetCode === assetCode);
        const now = new Date().toISOString();

        if (idx !== -1) {
          const existing = items[idx];
          if (existing.status === 'surplus') {
            items[idx] = { ...existing, scannedAt: now, remark: remark || existing.remark };
          } else {
            items[idx] = { ...existing, status: 'scanned', scannedAt: now, remark: remark || existing.remark };
          }
        } else {
          items.push({
            id: generateId(),
            taskId,
            assetId: '',
            assetCode,
            assetName: '未登记资产',
            status: 'surplus',
            scannedAt: now,
            remark,
          });
        }

        const scanned = items.filter((i) => i.status === 'scanned').length;
        const surplus = items.filter((i) => i.status === 'surplus').length;
        const deficit = items.filter((i) => i.status === 'missing').length;

        set({
          inventoryItems: { ...get().inventoryItems, [taskId]: items },
          inventoryTasks: get().inventoryTasks.map((t) =>
            t.id === taskId
              ? { ...t, scannedCount: scanned, surplusCount: surplus, deficitCount: deficit }
              : t
          ),
        });

        const justScanned = idx !== -1 ? items[idx] : items[items.length - 1];
        return justScanned;
      },

      markMissing: (taskId, assetId, remark) => {
        const items = [...get().inventoryItems[taskId]];
        const idx = items.findIndex((i) => i.assetId === assetId);
        if (idx !== -1) {
          items[idx] = { ...items[idx], status: 'missing', remark };
          set({ inventoryItems: { ...get().inventoryItems, [taskId]: items } });
          const scanned = items.filter((i) => i.status === 'scanned').length;
          const deficit = items.filter((i) => i.status === 'missing').length;
          const surplus = items.filter((i) => i.status === 'surplus').length;
          set({
            inventoryTasks: get().inventoryTasks.map((t) =>
              t.id === taskId
                ? { ...t, scannedCount: scanned, deficitCount: deficit, surplusCount: surplus }
                : t
            ),
          });
        }
      },

      completeInventoryTask: (taskId) => {
        const task = get().inventoryTasks.find((t) => t.id === taskId);
        if (!task || task.status === 'completed') return;

        const items = get().inventoryItems[taskId] || [];
        const scanned = items.filter((i) => i.status === 'scanned').length;
        const surplus = items.filter((i) => i.status === 'surplus').length;
        const deficit = items.filter((i) => i.status === 'missing').length;

        set({
          inventoryTasks: get().inventoryTasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: 'completed',
                  completedAt: new Date().toISOString(),
                  scannedCount: scanned,
                  surplusCount: surplus,
                  deficitCount: deficit,
                }
              : t
          ),
        });
      },

      getLifecycleRecords: (assetId) => {
        return get().lifecycleRecords[assetId] || generateMockLifecycleRecords(assetId);
      },

      addLifecycleRecord: (assetId, type, description, operator) => {
        const records = get().lifecycleRecords[assetId] || [];
        const newRecord: LifecycleRecord = {
          id: generateId(),
          assetId,
          type,
          description,
          operator,
          createdAt: new Date().toISOString(),
        };
        set({
          lifecycleRecords: {
            ...get().lifecycleRecords,
            [assetId]: [newRecord, ...records],
          },
        });
      },
    }),
    {
      name: 'asset-mgmt-storage',
    }
  )
);
