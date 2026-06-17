import { useState, useEffect } from 'react';
import { ArrowLeft, QrCode, Check, X, Search, CheckCircle2, AlertTriangle, PackagePlus, FileBarChart, Lock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { INVENTORY_ITEM_STATUSES } from '@/utils/constants';
import { formatDateTime } from '@/utils/helpers';

export default function InventoryScan() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const inventoryTasks = useAppStore((s) => s.inventoryTasks);
  const allInventoryItems = useAppStore((s) => s.inventoryItems);
  const scanAsset = useAppStore((s) => s.scanAsset);
  const completeInventoryTask = useAppStore((s) => s.completeInventoryTask);

  const task = inventoryTasks.find((t) => t.id === taskId);
  const items = taskId ? (allInventoryItems[taskId] || []) : [];

  const [scanCode, setScanCode] = useState('');
  const [scanRemark, setScanRemark] = useState('');
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; type: 'scanned' | 'surplus' } | null>(null);
  const [tab, setTab] = useState<'all' | 'missing' | 'scanned' | 'surplus'>('all');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (scanResult) {
      const timer = setTimeout(() => setScanResult(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [scanResult]);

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

  const handleScan = () => {
    if (!scanCode.trim()) return;
    const code = scanCode.trim().toUpperCase();
    const existingItem = items.find((i) => i.assetCode === code);
    if (existingItem && existingItem.status === 'surplus') {
      const result = scanAsset(task.id, code, scanRemark || undefined);
      if (result) {
        setScanResult({
          success: true,
          message: `盘盈资产重复扫描，已更新时间${scanRemark ? '和备注' : ''}：${code}`,
          type: 'surplus',
        });
      }
    } else if (existingItem && existingItem.status === 'scanned') {
      setScanResult({
        success: true,
        message: `资产已盘点，无需重复确认：${existingItem.assetName}`,
        type: 'scanned',
      });
    } else {
      const result = scanAsset(task.id, code, scanRemark || undefined);
      if (result) {
        setScanResult({
          success: true,
          message: result.status === 'scanned'
            ? `已确认：${result.assetName}`
            : `发现未登记资产：${result.assetCode}`,
          type: result.status as 'scanned' | 'surplus',
        });
      }
    }
    setScanCode('');
    setScanRemark('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleScan();
  };

  const filteredItems = items.filter((item) => {
    if (tab === 'all') return true;
    return item.status === tab;
  });

  const handleComplete = () => {
    completeInventoryTask(task.id);
    navigate(`/inventory/report/${task.id}`);
  };

  const totalCount = items.filter((i) => i.assetId).length;
  const scannedCount = items.filter((i) => i.status === 'scanned').length;
  const deficitCount = items.filter((i) => i.status === 'missing').length;
  const surplusCount = items.filter((i) => i.status === 'surplus').length;
  const progress = totalCount > 0 ? (scannedCount / totalCount) * 100 : 0;

  const isCompleted = task.status === 'completed';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-neutral-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-neutral-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-neutral-800">{task.name}</h1>
            <p className="text-sm text-neutral-500">
              创建人：{task.creator} · 创建时间：{formatDateTime(task.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge type="inventory" status={task.status} />
          {isCompleted ? (
            <button onClick={() => navigate(`/inventory/report/${task.id}`)} className="btn-primary">
              <FileBarChart className="w-4 h-4" />
              查看报告
            </button>
          ) : (
            <button onClick={() => setShowConfirm(true)} className="btn-success">
              <CheckCircle2 className="w-4 h-4" />
              结束盘点
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-sm text-neutral-500 mb-1">应盘点数量</p>
            <p className="text-3xl font-bold text-neutral-800">{totalCount}</p>
          </div>
        </div>
        <div className="card bg-success-50 border-success-200">
          <div className="card-body">
            <p className="text-sm text-success-700 mb-1">已盘点</p>
            <p className="text-3xl font-bold text-success-700">{scannedCount}</p>
          </div>
        </div>
        <div className="card bg-danger-50 border-danger-200">
          <div className="card-body">
            <p className="text-sm text-danger-700 mb-1">盘亏（未找到）</p>
            <p className="text-3xl font-bold text-danger-700">{deficitCount}</p>
          </div>
        </div>
        <div className="card bg-warning-50 border-warning-200">
          <div className="card-body">
            <p className="text-sm text-warning-700 mb-1">盘盈（未登记）</p>
            <p className="text-3xl font-bold text-warning-700">{surplusCount}</p>
          </div>
        </div>
      </div>

      {isCompleted ? (
        <div className="card bg-neutral-50 border-neutral-200">
          <div className="card-body">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-neutral-200 flex items-center justify-center">
                <Lock className="w-8 h-8 text-neutral-400" />
              </div>
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-success-600" />
                  <span className="font-semibold text-neutral-700">盘点已完成</span>
                  <span className="text-sm text-neutral-500">
                    完成时间：{task.completedAt ? formatDateTime(task.completedAt) : '-'}
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-success-500 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-neutral-500">
                  最终完成率：{progress.toFixed(1)}%（{scannedCount}/{totalCount}）
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
      <div className="card">
        <div className="card-body">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center">
              <QrCode className="w-8 h-8 text-primary-600" />
            </div>
            <div className="flex-1 space-y-3">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="text"
                    className="input pl-10 text-lg font-mono"
                    placeholder="扫描或输入资产编码，按回车确认..."
                    value={scanCode}
                    onChange={(e) => setScanCode(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                  />
                </div>
                <input
                  type="text"
                  className="input w-48"
                  placeholder="备注（可选）"
                  value={scanRemark}
                  onChange={(e) => setScanRemark(e.target.value)}
                />
                <button onClick={handleScan} className="btn-primary" disabled={!scanCode.trim()}>
                  <Check className="w-4 h-4" />
                  确认
                </button>
              </div>
              <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-600 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-neutral-500">
                盘点进度：{progress.toFixed(1)}%（{scannedCount}/{totalCount}）
              </p>
            </div>
          </div>
          {scanResult && (
            <div className={`mt-4 p-4 rounded-lg flex items-center gap-3 animate-[fade-in_0.2s_ease-out] ${
              scanResult.type === 'scanned'
                ? 'bg-success-50 border border-success-200'
                : 'bg-warning-50 border border-warning-200'
            }`}>
              {scanResult.type === 'scanned' ? (
                <CheckCircle2 className="w-5 h-5 text-success-600" />
              ) : (
                <PackagePlus className="w-5 h-5 text-warning-600" />
              )}
              <span className={`font-medium ${scanResult.type === 'scanned' ? 'text-success-700' : 'text-warning-700'}`}>
                {scanResult.message}
              </span>
            </div>
          )}
        </div>
      </div>
      )}

      <div className="card">
        <div className="card-header border-b border-neutral-200">
          <h2 className="text-lg font-semibold">盘点明细</h2>
          <div className="flex gap-1">
            {[
              { key: 'all', label: '全部', count: items.length },
              { key: 'missing', label: '盘亏', count: deficitCount },
              { key: 'scanned', label: '已盘点', count: scannedCount },
              { key: 'surplus', label: '盘盈', count: surplusCount },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key as any)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  tab === t.key
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {t.label}（{t.count}）
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>状态</th>
                <th>备注</th>
                <th>盘点时间</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-neutral-400">暂无数据</td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="font-mono text-xs text-primary-700">{item.assetCode}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {item.status === 'missing' && <AlertTriangle className="w-4 h-4 text-danger-500" />}
                        {item.status === 'surplus' && <PackagePlus className="w-4 h-4 text-warning-500" />}
                        {item.status === 'scanned' && <CheckCircle2 className="w-4 h-4 text-success-500" />}
                        <span>{item.assetName}</span>
                      </div>
                    </td>
                    <td><StatusBadge type="inventoryItem" status={item.status} /></td>
                    <td className="text-sm text-neutral-600">{item.remark || '-'}</td>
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

      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-[slide-up_0.2s_ease-out]">
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-warning-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-warning-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-800">确认结束盘点？</h3>
                  <p className="text-sm text-neutral-500">结束后将生成盈亏差异报告，无法继续扫码。</p>
                </div>
              </div>
              <div className="bg-neutral-50 rounded-lg p-4 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-success-600">{scannedCount}</p>
                  <p className="text-xs text-neutral-500">已盘点</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-danger-600">{deficitCount}</p>
                  <p className="text-xs text-neutral-500">盘亏</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-warning-600">{surplusCount}</p>
                  <p className="text-xs text-neutral-500">盘盈</p>
                </div>
              </div>
            </div>
            <div className="px-5 pb-5 flex justify-end gap-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleComplete}
                className="btn-primary"
              >
                <CheckCircle2 className="w-4 h-4" />
                确认结束
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
