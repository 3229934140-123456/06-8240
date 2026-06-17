# 企业IT资产全生命周期管理系统 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart LR
    subgraph "前端层 (Frontend)"
        A["React SPA"] --> B["路由层 (React Router)"]
        B --> C["页面组件"]
        C --> D["通用UI组件"]
        D --> E["状态管理 (Context + useReducer)"]
    end
    
    subgraph "数据层 (Data Layer)"
        F["Mock数据服务"]
        G["LocalStorage持久化"]
        H["数据格式化工具"]
    end
    
    subgraph "第三方服务 (External Services)"
        I["二维码生成 (qrcode.react)"]
        J["图表 (recharts)"]
        K["图标 (lucide-react)"]
    end
    
    E --> F
    F --> G
    C --> I
    C --> J
    D --> K
```

## 2. 技术描述
- **前端**: React@18 + TypeScript + tailwindcss@3 + vite
- **初始化工具**: vite-init (React + TypeScript模板)
- **后端**: 无后端，纯前端应用，使用Mock数据 + LocalStorage持久化
- **数据库**: LocalStorage (浏览器本地存储)
- **二维码**: qrcode.react@3
- **图表**: recharts@2
- **图标**: lucide-react@0.400.0
- **日期处理**: date-fns@3
- **UI组件**: 自研组件库 + TailwindCSS

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页仪表盘，资产统计概览 |
| /assets | 资产列表，支持多维筛选 |
| /assets/new | 新增资产录入 |
| /assets/:id | 资产详情页 |
| /borrow | 领用申请列表 |
| /borrow/new | 新建领用申请 |
| /return | 归还管理 |
| /repair | 维修工单列表 |
| /repair/new | 新建维修工单 |
| /scrap | 报废管理 |
| /inventory | 盘点任务列表 |
| /inventory/:id/scan | 扫码盘点 |
| /reports | 数据分析与导出 |

## 4. API定义（Mock服务层）

### 4.1 TypeScript类型定义

```typescript
// 资产状态
type AssetStatus = 'idle' | 'in_use' | 'repairing' | 'scrapped';

// 资产分类
type AssetCategory = 'computer' | 'monitor' | 'printer' | 'phone' | 'network' | 'other';

// 部门
type Department = 'tech' | 'finance' | 'hr' | 'marketing' | 'operations' | 'admin';

// 审批状态
type ApprovalStatus = 'pending' | 'approved' | 'rejected';

// 资产实体
interface Asset {
  id: string;
  code: string;              // 唯一资产编码
  name: string;
  category: AssetCategory;
  model: string;
  purchaseDate: string;
  value: number;
  location: string;
  department: Department;
  status: AssetStatus;
  currentUser?: string;      // 当前领用人
  borrowDate?: string;       // 领用时间
  qrCodeData: string;
  createdAt: string;
  updatedAt: string;
}

// 领用申请
interface BorrowRequest {
  id: string;
  assetId: string;
  assetCode: string;
  applicant: string;
  department: Department;
  purpose: string;
  status: ApprovalStatus;
  approver?: string;
  approvalComment?: string;
  createdAt: string;
  approvedAt?: string;
}

// 归还记录
interface ReturnRecord {
  id: string;
  assetId: string;
  assetCode: string;
  returner: string;
  condition: string;         // 资产状态说明
  statusNote: string;        // 详细状态说明
  acceptor: string;          // 验收人
  createdAt: string;
}

// 维修工单
interface RepairOrder {
  id: string;
  assetId: string;
  assetCode: string;
  faultDescription: string;
  sendDate: string;
  estimatedCost: number;
  actualCost?: number;
  returnDate?: string;
  repairResult?: string;
  status: 'pending' | 'repairing' | 'completed';
  createdAt: string;
}

// 报废申请
interface ScrapRequest {
  id: string;
  assetId: string;
  assetCode: string;
  reason: string;
  disposalMethod: string;    // 处置方式
  status: ApprovalStatus;
  applicant: string;
  approver?: string;
  approvalComment?: string;
  createdAt: string;
  approvedAt?: string;
}

// 盘点任务
interface InventoryTask {
  id: string;
  name: string;
  scope: 'all' | Department | string;  // 盘点范围
  creator: string;
  status: 'pending' | 'in_progress' | 'completed';
  totalCount: number;
  scannedCount: number;
  surplusCount: number;      // 盘盈
  deficitCount: number;      // 盘亏
  createdAt: string;
  completedAt?: string;
}

// 盘点明细
interface InventoryItem {
  id: string;
  taskId: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  status: 'scanned' | 'missing' | 'surplus';
  remark?: string;
  scannedAt?: string;
}

// 生命周期记录
interface LifecycleRecord {
  id: string;
  assetId: string;
  type: 'create' | 'borrow' | 'return' | 'repair' | 'scrap';
  description: string;
  operator: string;
  createdAt: string;
}
```

### 4.2 Mock服务方法

```typescript
// 资产管理
getAssets(filters?: AssetFilter): Asset[]
getAssetById(id: string): Asset | undefined
createAsset(data: CreateAssetData): Asset
updateAsset(id: string, data: Partial<Asset>): Asset
deleteAsset(id: string): void
generateAssetCode(category: AssetCategory): string

// 领用管理
getBorrowRequests(filter?: BorrowFilter): BorrowRequest[]
createBorrowRequest(data: CreateBorrowData): BorrowRequest
approveBorrowRequest(id: string, approved: boolean, comment: string): void

// 归还管理
getReturnRecords(): ReturnRecord[]
createReturnRecord(data: CreateReturnData): ReturnRecord

// 维修管理
getRepairOrders(): RepairOrder[]
createRepairOrder(data: CreateRepairData): RepairOrder
updateRepairOrder(id: string, data: Partial<RepairOrder>): RepairOrder

// 报废管理
getScrapRequests(): ScrapRequest[]
createScrapRequest(data: CreateScrapData): ScrapRequest
approveScrapRequest(id: string, approved: boolean, comment: string): void

// 盘点管理
getInventoryTasks(): InventoryTask[]
getInventoryItems(taskId: string): InventoryItem[]
createInventoryTask(data: CreateInventoryData): InventoryTask
scanAsset(taskId: string, assetCode: string): InventoryItem
completeInventoryTask(taskId: string): void

// 导出功能
exportToCSV(data: any[], filename: string): void
exportToExcel(data: any[], filename: string): void
```

## 5. 数据模型

### 5.1 ER图

```mermaid
erDiagram
    ASSET ||--o{ BORROW_REQUEST : has
    ASSET ||--o{ RETURN_RECORD : has
    ASSET ||--o{ REPAIR_ORDER : has
    ASSET ||--o{ SCRAP_REQUEST : has
    ASSET ||--o{ LIFECYCLE_RECORD : has
    ASSET ||--o{ INVENTORY_ITEM : has
    INVENTORY_TASK ||--o{ INVENTORY_ITEM : contains
    
    ASSET {
        string id PK
        string code UK
        string name
        string category
        string model
        string purchaseDate
        number value
        string location
        string department
        string status
        string currentUser
        string borrowDate
    }
    
    BORROW_REQUEST {
        string id PK
        string assetId FK
        string applicant
        string department
        string purpose
        string status
        string approver
    }
    
    RETURN_RECORD {
        string id PK
        string assetId FK
        string returner
        string condition
        string acceptor
    }
    
    REPAIR_ORDER {
        string id PK
        string assetId FK
        string faultDescription
        string sendDate
        number estimatedCost
        number actualCost
        string status
    }
    
    SCRAP_REQUEST {
        string id PK
        string assetId FK
        string reason
        string disposalMethod
        string status
        string approver
    }
    
    INVENTORY_TASK {
        string id PK
        string name
        string scope
        string status
        number totalCount
    }
    
    INVENTORY_ITEM {
        string id PK
        string taskId FK
        string assetId FK
        string assetCode
        string status
    }
    
    LIFECYCLE_RECORD {
        string id PK
        string assetId FK
        string type
        string description
        string operator
    }
```

### 5.2 数据初始化

系统首次加载时初始化以下Mock数据：
- 50条资产记录（覆盖各品类、状态、部门、位置）
- 10条领用申请记录（含待审批、已批准、已驳回）
- 8条归还记录
- 5条维修工单（含维修中、已完成）
- 3条报废申请
- 2个盘点任务（进行中、已完成）

## 6. 项目目录结构

```
src/
├── components/          # 通用UI组件
│   ├── Layout/         # 布局组件（侧边栏、顶部栏）
│   ├── DataTable/      # 数据表格组件
│   ├── StatusBadge/    # 状态标签组件
│   ├── Modal/          # 弹窗组件
│   ├── Form/           # 表单组件
│   └── QrCode/         # 二维码组件
├── pages/              # 页面组件
│   ├── Dashboard/      # 首页仪表盘
│   ├── Assets/         # 资产管理
│   ├── Borrow/         # 领用管理
│   ├── Return/         # 归还管理
│   ├── Repair/         # 维修管理
│   ├── Scrap/          # 报废管理
│   ├── Inventory/      # 盘点管理
│   └── Reports/        # 数据分析
├── services/           # Mock数据服务
│   ├── assetService.ts
│   ├── borrowService.ts
│   ├── returnService.ts
│   ├── repairService.ts
│   ├── scrapService.ts
│   └── inventoryService.ts
├── store/              # 状态管理
│   ├── index.tsx       # Context Provider
│   └── reducers.ts     # Reducer定义
├── types/              # TypeScript类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── helpers.ts      # 通用辅助函数
│   ├── export.ts       # 导出功能
│   └── constants.ts    # 常量定义
├── App.tsx
├── main.tsx
└── index.css
```
