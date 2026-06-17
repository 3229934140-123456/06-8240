import { ArrowLeft, FileBarChart, Download, CheckCircle2, AlertTriangle, PackagePlus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDateTime } from '@/utils/helpers';
import { exportToCSV } from '@/utils/export';
import { getDepartmentLabel } from '@/utils/constants';

export default function InventoryReport() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const inventoryTasks = useAppStore((s) => s.inventoryTasks);
  const allInventoryItems = useAppStore((s) => s.inventoryItems);
  const allAssets = useAppStore((s) => s.assets);

  const task = inventoryTasks.find((t) => t.id === taskId);
  const items = taskId ? (allInventoryItems[taskId] || []) : [];
  const getAssetById = (id: string) => allAssets.find((a) => a.id === id);

  if (!task) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-neutral-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-neutral-800">任务不存在</h1>
          </div>
        </div>
      </div>
    );
  }

  const scannedItems = items.filter((i) => i.status === 'scanned');
  const missingItems = items.filter((i) => i.status === 'missing');
  const surplusItems = items.filter((i) => i.status === 'surplus');

  const scannedCount = scannedItems.length;
  const missingCount = missingItems.length;
  const surplusCount = surplusItems.length;
  const totalCount = items.filter((i) => i.assetId).length;
  const progress = totalCount > 0 ? (scannedCount / totalCount) * 100 : 0;

  const missingAssetsValue = missingItems.reduce((sum, item) => {
    const asset = getAssetById(item.assetId);
    return sum + (asset?.value || 0);
  }, 0);

  const handleExport = () => {
    const csvData = items.map((item) => {
      const asset = getAssetById(item.assetId);
      return {
        资产编码: item.assetCode,
        资产名称: item.assetName,
        状态: item.status === 'scanned' ? '已盘点' : item.status === 'missing' ? '盘亏' : '盘盈',
        规格型号: asset?.model || '-',
        资产原值: asset ? formatCurrency(asset.value) : '-',
        所在部门: asset ? getDepartmentLabel(asset.department) : '-',
        存放位置: asset?.location || '-',
        备注: item.remark || '',
        盘点时间: item.scannedAt ? formatDateTime(item.scannedAt) : '',
      };
    });
    exportToCSV(csvData, `盘点差异报告_${task.name}_${new Date().toISOString().split('T')[0]}`);
  };

  const getScopeLabel = (scope: string) => {
    if (scope === 'all') return '全部部门';
    return getDepartmentLabel(scope as any);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-neutral-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-neutral-800">{task.name} - 差异报告</h1>
            <p className="text-sm text-neutral-500">
              创建人：{task.creator} · 盘点范围：{getScopeLabel(task.scope)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge type="inventory" status={task.status} />
          <button onClick={handleExport} className="btn-primary">
            <Download className="w-4 h-4" />
            导出报告
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-sm text-neutral-500 mb-1">应盘点数量</p>
            <p className="text-3xl font-bold text-neutral-800">{totalCount}</p>
          </div>
        </div>
        <div className="card bg-success-50 border-success-200">
          <div className="card-body">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-success-600" />
              <p className="text-sm text-success-700">已盘点</p>
            </div>
            <p className="text-3xl font-bold text-success-700">{scannedCount}</p>
          </div>
        </div>
        <div className="card bg-danger-50 border-danger-200">
          <div className="card-body">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-danger-600" />
              <p className="text-sm text-danger-700">盘亏数量</p>
            </div>
            <p className="text-3xl font-bold text-danger-700">{missingCount}</p>
            <p className="text-xs text-danger-600 mt-1">涉及金额：{formatCurrency(missingAssetsValue)}</p>
          </div>
        </div>
        <div className="card bg-warning-50 border-warning-200">
          <div className="card-body">
            <div className="flex items-center gap-2 mb-1">
              <PackagePlus className="w-4 h-4 text-warning-600" />
              <p className="text-sm text-warning-700">盘盈数量</p>
            </div>
            <p className="text-3xl font-bold text-warning-700">{surplusCount}</p>
          </div>
        </div>
        <div className="card bg-primary-50 border-primary-200">
          <div className="card-body">
            <p className="text-sm text-primary-700 mb-1">完成率</p>
            <p className="text-3xl font-bold text-primary-700">{progress.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-danger-600" />
            <h2 className="text-lg font-semibold">盘亏明细（{missingItems.length}）</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>规格型号</th>
                <th>资产原值</th>
                <th>所在部门</th>
                <th>存放位置</th>
                <th>领用人</th>
              </tr>
            </thead>
            <tbody>
              {missingItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-neutral-400">无盘亏资产</td>
                </tr>
              ) : (
                missingItems.map((item) => {
                  const asset = getAssetById(item.assetId);
                  return (
                    <tr key={item.id}>
                      <td className="font-mono text-xs text-primary-700">{item.assetCode}</td>
                      <td className="font-medium text-neutral-800">{item.assetName}</td>
                      <td>{asset?.model || '-'}</td>
                      <td>{asset ? formatCurrency(asset.value) : '-'}</td>
                      <td>{asset ? getDepartmentLabel(asset.department) : '-'}</td>
                      <td>{asset?.location || '-'}</td>
                      <td>{asset?.currentUser || '-'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-warning-600" />
            <h2 className="text-lg font-semibold">盘盈明细（{surplusItems.length}）</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>备注</th>
                <th>扫描时间</th>
              </tr>
            </thead>
            <tbody>
              {surplusItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-neutral-400">无盘盈资产</td>
                </tr>
              ) : (
                surplusItems.map((item) => (
                  <tr key={item.id}>
                    <td className="font-mono text-xs text-primary-700">{item.assetCode}</td>
                    <td>{item.assetName}</td>
                    <td>{item.remark || '-'}</td>
                    <td className="text-xs text-neutral-500">
                      {item.scannedAt ? formatDateTime(item.scannedAt) : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-success-600" />
            <h2 className="text-lg font-semibold">已盘点明细（{scannedItems.length}）</h2>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>规格型号</th>
                <th>所在部门</th>
                <th>存放位置</th>
                <th>盘点时间</th>
              </tr>
            </thead>
            <tbody>
              {scannedItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-neutral-400">暂无已盘点资产</td>
                </tr>
              ) : (
                scannedItems.map((item) => {
                  const asset = getAssetById(item.assetId);
                  return (
                    <tr key={item.id}>
                      <td className="font-mono text-xs text-primary-700">{item.assetCode}</td>
                      <td>{item.assetName}</td>
                      <td>{asset?.model || '-'}</td>
                      <td>{asset ? getDepartmentLabel(asset.department) : '-'}</td>
                      <td>{asset?.location || '-'}</td>
                      <td className="text-xs text-neutral-500">
                        {item.scannedAt ? formatDateTime(item.scannedAt) : '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card bg-neutral-50">
        <div className="card-body">
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="text-neutral-500 mb-1">盘点任务名称</p>
              <p className="font-medium text-neutral-800">{task.name}</p>
            </div>
            <div>
              <p className="text-neutral-500 mb-1">盘点范围</p>
              <p className="font-medium text-neutral-800">{getScopeLabel(task.scope)}</p>
            </div>
            <div>
              <p className="text-neutral-500 mb-1">创建人</p>
              <p className="font-medium text-neutral-800">{task.creator}</p>
            </div>
            <div>
              <p className="text-neutral-500 mb-1">创建时间</p>
              <p className="font-medium text-neutral-800">{formatDateTime(task.createdAt)}</p>
            </div>
            <div>
              <p className="text-neutral-500 mb-1">完成时间</p>
              <p className="font-medium text-neutral-800">{task.completedAt ? formatDateTime(task.completedAt) : '-'}</p>
            </div>
            <div>
              <p className="text-neutral-500 mb-1">报告生成时间</p>
              <p className="font-medium text-neutral-800">{formatDateTime(new Date().toISOString())}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
