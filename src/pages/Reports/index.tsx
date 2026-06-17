import { useState, useMemo } from 'react';
import {
  FileBarChart,
  Download,
  PieChart,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Wrench,
  ClipboardList,
} from 'lucide-react';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ASSET_CATEGORIES,
  ASSET_STATUSES,
  DEPARTMENTS,
  getCategoryLabel,
  getDepartmentLabel,
  getStatusLabel,
} from '@/utils/constants';
import { formatCurrency, formatNumber, getYearsSince } from '@/utils/helpers';
import { exportToCSV } from '@/utils/export';

const COLORS = ['#1e3a5f', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function Reports() {
  const assets = useAppStore((s) => s.assets);
  const repairOrders = useAppStore((s) => s.repairOrders);
  const borrowRequests = useAppStore((s) => s.borrowRequests);
  const scrapRequests = useAppStore((s) => s.scrapRequests);
  const inventoryTasks = useAppStore((s) => s.inventoryTasks);

  const [exportType, setExportType] = useState('assets');

  const totalValue = useMemo(() => assets.reduce((sum, a) => sum + a.value, 0), [assets]);
  const activeValue = useMemo(
    () => assets.filter((a) => a.status !== 'scrapped').reduce((sum, a) => sum + a.value, 0),
    [assets]
  );

  const depreciationWarning = useMemo(
    () => assets.filter((a) => a.status !== 'scrapped' && getYearsSince(a.purchaseDate) >= 4),
    [assets]
  );

  const totalRepairCost = useMemo(
    () => repairOrders.reduce((sum, o) => sum + (o.actualCost || 0), 0),
    [repairOrders]
  );

  const statusData = useMemo(() => {
    return ASSET_STATUSES.map((s) => ({
      name: s.label,
      value: assets.filter((a) => a.status === s.value).length,
    })).filter((d) => d.value > 0);
  }, [assets]);

  const categoryData = useMemo(() => {
    return ASSET_CATEGORIES.map((c) => ({
      name: c.label,
      value: assets.filter((a) => a.category === c.value).length,
      总价值: assets.filter((a) => a.category === c.value).reduce((sum, a) => sum + a.value, 0),
    })).filter((d) => d.value > 0);
  }, [assets]);

  const departmentData = useMemo(() => {
    return DEPARTMENTS.map((d) => ({
      name: d.label,
      数量: assets.filter((a) => a.department === d.value).length,
      价值: assets.filter((a) => a.department === d.value).reduce((sum, a) => sum + a.value, 0),
    })).filter((d) => d.数量 > 0);
  }, [assets]);

  const handleExport = () => {
    let data: any[] = [];
    let filename = '';

    switch (exportType) {
      case 'assets':
        data = assets.map((a) => ({
          资产编码: a.code,
          资产名称: a.name,
          品类: getCategoryLabel(a.category),
          型号: a.model,
          购置日期: a.purchaseDate,
          资产原值: formatCurrency(a.value),
          所在部门: getDepartmentLabel(a.department),
          存放位置: a.location,
          当前状态: getStatusLabel(a.status),
          当前领用人: a.currentUser || '',
          领用日期: a.borrowDate || '',
          使用年限: `${getYearsSince(a.purchaseDate)}年`,
        }));
        filename = `资产台账_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'borrow':
        data = borrowRequests.map((r) => ({
          申请编号: r.id.slice(-8).toUpperCase(),
          资产编码: r.assetCode,
          资产名称: r.assetName,
          申请人: r.applicant,
          申请部门: getDepartmentLabel(r.department),
          领用用途: r.purpose,
          申请状态: r.status === 'pending' ? '待审批' : r.status === 'approved' ? '已批准' : '已驳回',
          审批人: r.approver || '',
          审批意见: r.approvalComment || '',
          申请时间: r.createdAt,
          审批时间: r.approvedAt || '',
        }));
        filename = `领用记录_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'repair':
        data = repairOrders.map((o) => ({
          工单编号: o.id.slice(-8).toUpperCase(),
          资产编码: o.assetCode,
          资产名称: o.assetName,
          故障描述: o.faultDescription,
          送修日期: o.sendDate,
          预计费用: formatCurrency(o.estimatedCost),
          实际费用: o.actualCost !== undefined ? formatCurrency(o.actualCost) : '',
          取回日期: o.returnDate || '',
          维修结果: o.repairResult || '',
          状态: o.status === 'pending' ? '待送修' : o.status === 'repairing' ? '维修中' : '已完成',
        }));
        filename = `维修记录_${new Date().toISOString().split('T')[0]}`;
        break;
      case 'scrap':
        data = scrapRequests.map((r) => ({
          申请编号: r.id.slice(-8).toUpperCase(),
          资产编码: r.assetCode,
          资产名称: r.assetName,
          报废原因: r.reason,
          处置方式: r.disposalMethod,
          申请人: r.applicant,
          审批状态: r.status === 'pending' ? '待审批' : r.status === 'approved' ? '已批准' : '已驳回',
          审批人: r.approver || '',
          审批意见: r.approvalComment || '',
          申请时间: r.createdAt,
          审批时间: r.approvedAt || '',
        }));
        filename = `报废记录_${new Date().toISOString().split('T')[0]}`;
        break;
    }

    exportToCSV(data, filename);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 mb-1">数据分析与导出</h1>
          <p className="text-sm text-neutral-500">多维度资产统计分析和数据导出</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="select w-40"
            value={exportType}
            onChange={(e) => setExportType(e.target.value)}
          >
            <option value="assets">资产台账</option>
            <option value="borrow">领用记录</option>
            <option value="repair">维修记录</option>
            <option value="scrap">报废记录</option>
          </select>
          <button onClick={handleExport} className="btn-primary">
            <Download className="w-4 h-4" />
            导出CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-neutral-500">资产总数</p>
              <ClipboardList className="w-5 h-5 text-primary-600" />
            </div>
            <p className="text-3xl font-bold text-neutral-800">{formatNumber(assets.length)}</p>
            <p className="text-xs text-neutral-500 mt-1">
              在用：{assets.filter((a) => a.status === 'in_use').length} 台
            </p>
          </div>
        </div>
        <div className="card bg-success-50 border-success-200">
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-success-700">资产总值</p>
              <TrendingUp className="w-5 h-5 text-success-600" />
            </div>
            <p className="text-3xl font-bold text-success-700">{formatCurrency(totalValue)}</p>
            <p className="text-xs text-success-600 mt-1">
              在用价值：{formatCurrency(activeValue)}
            </p>
          </div>
        </div>
        <div className="card bg-warning-50 border-warning-200">
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-warning-700">累计维修费用</p>
              <Wrench className="w-5 h-5 text-warning-600" />
            </div>
            <p className="text-3xl font-bold text-warning-700">{formatCurrency(totalRepairCost)}</p>
            <p className="text-xs text-warning-600 mt-1">
              工单总数：{repairOrders.length} 单
            </p>
          </div>
        </div>
        <div className="card bg-danger-50 border-danger-200">
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-danger-700">折旧预警</p>
              <AlertTriangle className="w-5 h-5 text-danger-600" />
            </div>
            <p className="text-3xl font-bold text-danger-700">{depreciationWarning.length}</p>
            <p className="text-xs text-danger-600 mt-1">
              使用年限≥4年，建议评估报废
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="card">
          <div className="card-header">
            <PieChart className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold">资产状态分布</h2>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <RechartsPieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <BarChart3 className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold">资产品类分布</h2>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: any, name: string) => [
                  name === '总价值' ? formatCurrency(value) : value,
                  name
                ]} />
                <Legend />
                <Bar dataKey="value" name="数量" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="总价值" name="总价值(元)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <BarChart3 className="w-5 h-5 text-primary-600" />
          <h2 className="text-lg font-semibold">各部门资产统计</h2>
        </div>
        <div className="card-body">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={departmentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value: any, name: string) => [
                name === '价值' ? formatCurrency(value) : value,
                name
              ]} />
              <Legend />
              <Bar yAxisId="left" dataKey="数量" name="数量(台)" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="价值" name="价值(元)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning-600" />
            <h2 className="text-lg font-semibold">折旧预警资产（使用年限≥4年）</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>规格型号</th>
                <th>购置日期</th>
                <th>使用年限</th>
                <th>资产原值</th>
                <th>所在部门</th>
                <th>当前状态</th>
              </tr>
            </thead>
            <tbody>
              {depreciationWarning.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-neutral-400">暂无折旧预警资产</td>
                </tr>
              ) : (
                depreciationWarning.map((a) => {
                  const years = getYearsSince(a.purchaseDate);
                  return (
                    <tr key={a.id}>
                      <td className="font-mono text-xs text-primary-700">{a.code}</td>
                      <td>{a.name}</td>
                      <td>{a.model}</td>
                      <td>{a.purchaseDate}</td>
                      <td>
                        <span className={`font-semibold ${years >= 5 ? 'text-danger-600' : 'text-warning-600'}`}>
                          {years}年
                          {years >= 5 && '（超期）'}
                        </span>
                      </td>
                      <td>{formatCurrency(a.value)}</td>
                      <td>{getDepartmentLabel(a.department)}</td>
                      <td><StatusBadge type="asset" status={a.status} /></td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card bg-neutral-50">
        <div className="card-body grid grid-cols-4 gap-8 text-sm">
          <div>
            <p className="text-neutral-500 mb-1">待审批领用</p>
            <p className="font-semibold text-neutral-800 text-lg">
              {borrowRequests.filter((r) => r.status === 'pending').length} 条
            </p>
          </div>
          <div>
            <p className="text-neutral-500 mb-1">待审批报废</p>
            <p className="font-semibold text-neutral-800 text-lg">
              {scrapRequests.filter((r) => r.status === 'pending').length} 条
            </p>
          </div>
          <div>
            <p className="text-neutral-500 mb-1">维修中设备</p>
            <p className="font-semibold text-neutral-800 text-lg">
              {repairOrders.filter((o) => o.status !== 'completed').length} 台
            </p>
          </div>
          <div>
            <p className="text-neutral-500 mb-1">进行中盘点</p>
            <p className="font-semibold text-neutral-800 text-lg">
              {inventoryTasks.filter((t) => t.status === 'in_progress').length} 个
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
