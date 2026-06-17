import type {
  Asset,
  BorrowRequest,
  ReturnRecord,
  RepairOrder,
  ScrapRequest,
  InventoryTask,
  InventoryItem,
  LifecycleRecord,
} from '@/types';

const assetNames: Record<string, string[]> = {
  computer: ['ThinkPad X1 Carbon', 'MacBook Pro 14', 'Dell Latitude 5420', 'HP EliteBook 840', '联想ThinkCentre'],
  monitor: ['戴尔U2723QE', 'LG 27UK850', '三星S27A800', '华硕PA279CV', 'AOC U2790PQU'],
  printer: ['HP LaserJet Pro', '佳能MF645Cx', '爱普生L4168', '兄弟DCP-L2550DW', '富士施乐DocuPrint'],
  phone: ['华为Mate 60 Pro', 'iPhone 15 Pro', '小米14', 'OPPO Find X7', 'vivo X100'],
  network: ['思科交换机', '华为路由器', 'TP-Link AP', 'H3C防火墙', '锐捷核心交换机'],
  other: ['投影仪EPSON', '视频会议终端', 'UPS电源', '扫描仪', '移动硬盘柜'],
};

const employees = ['张伟', '李娜', '王磊', '刘洋', '陈静', '杨帆', '赵敏', '周杰', '吴芳', '郑涛'];

const randomDate = (startYear: number = 2022): string => {
  const start = new Date(startYear, 0, 1);
  const end = new Date();
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString();
};

const randomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const randomNumber = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const generateMockAssets = (): Asset[] => {
  const assets: Asset[] = [];
  const categories: Asset['category'][] = ['computer', 'monitor', 'printer', 'phone', 'network', 'other'];
  const statuses: Asset['status'][] = ['idle', 'in_use', 'repairing', 'scrapped'];
  const departments: Asset['department'][] = ['tech', 'finance', 'hr', 'marketing', 'operations', 'admin'];
  const locations = [
    'A栋1F-仓库', 'A栋2F-办公区', 'A栋3F-办公区', 'A栋4F-会议室',
    'B栋1F-数据中心', 'B栋2F-研发区', 'B栋3F-测试区', 'C栋1F-前台',
  ];

  for (let i = 0; i < 50; i++) {
    const category = randomItem(categories);
    const status = randomItem(statuses);
    const dept = randomItem(departments);
    const createdAt = randomDate(2022);

    assets.push({
      id: `asset-${i + 1}`,
      code: `${category.toUpperCase().slice(0, 3)}-${new Date(createdAt).getFullYear()}${String(new Date(createdAt).getMonth() + 1).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
      name: randomItem(assetNames[category]),
      category,
      model: `Model-${randomNumber(100, 999)}`,
      purchaseDate: new Date(createdAt).toISOString().split('T')[0],
      value: randomNumber(1000, 20000),
      location: randomItem(locations),
      department: dept,
      status,
      currentUser: status === 'in_use' ? randomItem(employees) : undefined,
      borrowDate: status === 'in_use' ? randomDate(2024).split('T')[0] : undefined,
      qrCodeData: `ASSET-${i + 1}`,
      createdAt,
      updatedAt: createdAt,
    });
  }
  return assets;
};

export const generateMockBorrowRequests = (assets: Asset[]): BorrowRequest[] => {
  const requests: BorrowRequest[] = [];
  const statuses: BorrowRequest['status'][] = ['pending', 'approved', 'rejected'];
  const departments: BorrowRequest['department'][] = ['tech', 'finance', 'hr', 'marketing', 'operations', 'admin'];
  const purposes = ['项目开发使用', '日常办公需要', '客户拜访使用', '培训学习使用', '临时替代设备'];

  for (let i = 0; i < 10; i++) {
    const asset = assets[i % assets.length];
    requests.push({
      id: `borrow-${i + 1}`,
      assetId: asset.id,
      assetCode: asset.code,
      assetName: asset.name,
      applicant: randomItem(employees),
      department: randomItem(departments),
      purpose: randomItem(purposes),
      status: statuses[i % 3],
      approver: statuses[i % 3] !== 'pending' ? randomItem(employees) : undefined,
      approvalComment: statuses[i % 3] === 'rejected' ? '当前设备库存不足，请稍后再申请' : '同意申请，按规定使用',
      createdAt: randomDate(2024),
      approvedAt: statuses[i % 3] !== 'pending' ? randomDate(2024) : undefined,
    });
  }
  return requests;
};

export const generateMockReturnRecords = (assets: Asset[]): ReturnRecord[] => {
  const records: ReturnRecord[] = [];
  const conditions: ReturnRecord['condition'][] = ['excellent', 'good', 'fair', 'poor'];
  const notes = [
    '设备完好，外观无磨损',
    '有轻微使用痕迹，功能正常',
    '外观有明显划痕，不影响使用',
    '键盘部分按键磨损，整体可用',
  ];

  for (let i = 0; i < 8; i++) {
    const asset = assets[(i + 10) % assets.length];
    records.push({
      id: `return-${i + 1}`,
      assetId: asset.id,
      assetCode: asset.code,
      assetName: asset.name,
      returner: randomItem(employees),
      condition: conditions[i % 4],
      statusNote: notes[i % 4],
      acceptor: randomItem(employees),
      createdAt: randomDate(2024),
    });
  }
  return records;
};

export const generateMockRepairOrders = (assets: Asset[]): RepairOrder[] => {
  const orders: RepairOrder[] = [];
  const statuses: RepairOrder['status'][] = ['pending', 'repairing', 'completed'];
  const faults = [
    '屏幕闪烁，无法正常显示',
    '电池续航时间短，需要更换',
    '键盘按键失灵',
    '系统频繁崩溃，需要重装',
    '风扇异响，散热不良',
  ];
  const results = [
    '已更换屏幕，测试正常',
    '已更换电池，续航恢复正常',
    '已更换键盘，功能正常',
    '已重装系统，安装必要软件',
    '已清理风扇，更换散热硅脂',
  ];

  for (let i = 0; i < 5; i++) {
    const asset = assets[(i + 20) % assets.length];
    const status = statuses[i % 3];
    orders.push({
      id: `repair-${i + 1}`,
      assetId: asset.id,
      assetCode: asset.code,
      assetName: asset.name,
      faultDescription: faults[i % 5],
      sendDate: randomDate(2024).split('T')[0],
      estimatedCost: randomNumber(200, 2000),
      actualCost: status === 'completed' ? randomNumber(200, 2500) : undefined,
      returnDate: status === 'completed' ? randomDate(2024).split('T')[0] : undefined,
      repairResult: status === 'completed' ? results[i % 5] : undefined,
      status,
      createdAt: randomDate(2024),
    });
  }
  return orders;
};

export const generateMockScrapRequests = (assets: Asset[]): ScrapRequest[] => {
  const requests: ScrapRequest[] = [];
  const reasons = [
    '设备已使用5年以上，性能严重不足',
    '主板损坏，维修费用超过设备残值',
    '屏幕碎裂，维修成本过高',
  ];
  const disposalMethods = ['回收处理', '变卖处置', '捐赠', '销毁'];

  for (let i = 0; i < 3; i++) {
    const asset = assets[(i + 30) % assets.length];
    requests.push({
      id: `scrap-${i + 1}`,
      assetId: asset.id,
      assetCode: asset.code,
      assetName: asset.name,
      reason: reasons[i % 3],
      disposalMethod: disposalMethods[i % 4],
      status: i === 0 ? 'pending' : (i === 1 ? 'approved' : 'rejected'),
      applicant: randomItem(employees),
      approver: i !== 0 ? randomItem(employees) : undefined,
      approvalComment: i === 2 ? '请评估维修成本后再提交申请' : '同意报废，按规定处置',
      createdAt: randomDate(2024),
      approvedAt: i !== 0 ? randomDate(2024) : undefined,
    });
  }
  return requests;
};

export const generateMockInventoryTasks = (assets: Asset[]): InventoryTask[] => {
  return [
    {
      id: 'inventory-1',
      name: '2024年Q4季度全公司盘点',
      scope: 'all',
      creator: '资产管理员',
      status: 'completed',
      totalCount: 50,
      scannedCount: 48,
      surplusCount: 1,
      deficitCount: 2,
      createdAt: new Date('2024-12-15').toISOString(),
      completedAt: new Date('2024-12-20').toISOString(),
    },
    {
      id: 'inventory-2',
      name: '2025年Q1技术部资产盘点',
      scope: 'tech',
      creator: '资产管理员',
      status: 'in_progress',
      totalCount: 18,
      scannedCount: 12,
      surplusCount: 0,
      deficitCount: 1,
      createdAt: new Date().toISOString(),
    },
  ];
};

export const generateMockInventoryItems = (taskId: string, assets: Asset[]): InventoryItem[] => {
  const items: InventoryItem[] = [];
  const statuses: InventoryItem['status'][] = ['scanned', 'missing', 'surplus'];

  if (taskId === 'inventory-1') {
    for (let i = 0; i < 50; i++) {
      const asset = assets[i];
      const isMissing = i === 5 || i === 23;
      const isSurplus = i === 35;
      items.push({
        id: `item-${taskId}-${i + 1}`,
        taskId,
        assetId: isSurplus ? 'asset-new-1' : asset.id,
        assetCode: isSurplus ? 'OTH-2024010051' : asset.code,
        assetName: isSurplus ? '未登记USB集线器' : asset.name,
        status: isMissing ? 'missing' : isSurplus ? 'surplus' : 'scanned',
        scannedAt: !isMissing ? randomDate(2024) : undefined,
        remark: isMissing ? '工位未找到该设备' : isSurplus ? '仓库发现未登记设备' : undefined,
      });
    }
  } else if (taskId === 'inventory-2') {
    const techAssets = assets.filter((a) => a.department === 'tech');
    for (let i = 0; i < techAssets.length; i++) {
      const asset = techAssets[i];
      const scanned = i < 12;
      const missing = i === 8;
      items.push({
        id: `item-${taskId}-${i + 1}`,
        taskId,
        assetId: asset.id,
        assetCode: asset.code,
        assetName: asset.name,
        status: !scanned ? 'missing' : missing ? 'missing' : 'scanned',
        scannedAt: scanned && !missing ? randomDate(2025) : undefined,
        remark: missing ? '研发区工位未找到' : undefined,
      });
    }
  }

  return items;
};

export const generateMockLifecycleRecords = (assetId: string): LifecycleRecord[] => {
  const records: LifecycleRecord[] = [
    {
      id: `lc-${assetId}-1`,
      assetId,
      type: 'create',
      description: '资产录入系统，完成初始登记',
      operator: '资产管理员',
      createdAt: randomDate(2022),
    },
    {
      id: `lc-${assetId}-2`,
      assetId,
      type: 'borrow',
      description: `${randomItem(employees)} 领用该设备`,
      operator: randomItem(employees),
      createdAt: randomDate(2023),
    },
    {
      id: `lc-${assetId}-3`,
      assetId,
      type: 'return',
      description: '设备归还入库，状态良好',
      operator: randomItem(employees),
      createdAt: randomDate(2024),
    },
  ];
  return records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
