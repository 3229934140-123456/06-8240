import { useState } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { RETURN_CONDITIONS } from '@/utils/constants';
import { formatCurrency, formatDateTime } from '@/utils/helpers';

export default function ReturnPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedAssetId = (location.state as any)?.assetId;
  const allAssets = useAppStore((s) => s.assets);
  const createReturnRecord = useAppStore((s) => s.createReturnRecord);
  const returnRecords = useAppStore((s) => s.returnRecords);

  const inUseAssets = allAssets.filter((a) => a.status === 'in_use');

  const [form, setForm] = useState({
    assetId: preselectedAssetId || '',
    returner: '',
    condition: 'good' as 'excellent' | 'good' | 'fair' | 'poor',
    statusNote: '',
    acceptor: '资产管理员',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedAsset = inUseAssets.find((a) => a.id === form.assetId);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.assetId) newErrors.assetId = '请选择归还资产';
    if (!form.returner.trim()) newErrors.returner = '请输入归还人';
    if (!form.statusNote.trim()) newErrors.statusNote = '请填写资产状态说明';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createReturnRecord({
      assetId: form.assetId,
      returner: form.returner,
      condition: form.condition,
      statusNote: form.statusNote,
      acceptor: form.acceptor,
    });

    alert('归还登记成功！资产已更新为闲置状态');
    navigate(0);
  };

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('/')} className="flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </button>

      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-neutral-800">归还登记</h2>
          </div>
          <form onSubmit={handleSubmit} className="card-body">
            <div className="form-group">
              <label className="label label-required">选择归还资产</label>
              <select
                className={`select ${errors.assetId ? 'border-danger-500' : ''}`}
                value={form.assetId}
                onChange={(e) => setForm({ ...form, assetId: e.target.value })}
              >
                <option value="">请选择要归还的资产（仅显示在用状态）</option>
                {inUseAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} - {a.name} (领用人：{a.currentUser})
                  </option>
                ))}
              </select>
              {errors.assetId && <p className="text-xs text-danger-500 mt-1">{errors.assetId}</p>}
            </div>

            {selectedAsset && (
              <div className="bg-success-50 rounded-lg p-4 mb-5 border border-success-100">
                <h4 className="font-medium text-neutral-800 mb-2">资产信息</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-neutral-500">资产编码：</span>
                    <span className="font-mono text-primary-700">{selectedAsset.code}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">资产名称：</span>
                    <span className="text-neutral-800">{selectedAsset.name}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">当前领用人：</span>
                    <span className="text-neutral-800">{selectedAsset.currentUser}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">资产价值：</span>
                    <span className="font-mono">{formatCurrency(selectedAsset.value)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="label label-required">归还人</label>
                <input
                  type="text"
                  className={`input ${errors.returner ? 'border-danger-500' : ''}`}
                  value={form.returner}
                  onChange={(e) => setForm({ ...form, returner: e.target.value })}
                  placeholder="请输入归还人姓名"
                />
                {errors.returner && <p className="text-xs text-danger-500 mt-1">{errors.returner}</p>}
              </div>
              <div className="form-group">
                <label className="label label-required">验收人</label>
                <input
                  type="text"
                  className="input"
                  value={form.acceptor}
                  onChange={(e) => setForm({ ...form, acceptor: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label label-required">资产状态</label>
              <select
                className="select"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value as any })}
              >
                {RETURN_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label label-required">状态说明</label>
              <textarea
                className={`textarea ${errors.statusNote ? 'border-danger-500' : ''}`}
                value={form.statusNote}
                onChange={(e) => setForm({ ...form, statusNote: e.target.value })}
                placeholder="请详细描述资产当前状态、外观情况、是否有损坏等"
                rows={3}
              />
              {errors.statusNote && <p className="text-xs text-danger-500 mt-1">{errors.statusNote}</p>}
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => navigate('/')} className="btn-secondary">
                取消
              </button>
              <button type="submit" className="btn-success">
                <CheckCircle className="w-4 h-4" />
                确认验收
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold text-neutral-800">最近归还记录</h2>
          </div>
          <div className="card-body">
            {returnRecords.length === 0 ? (
              <div className="py-8 text-center text-neutral-400">暂无归还记录</div>
            ) : (
              <div className="space-y-3">
                {returnRecords.slice(0, 10).map((record) => (
                  <div key={record.id} className="flex items-start justify-between p-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-neutral-800">{record.assetName}</p>
                        <StatusBadge type="asset" status="idle" />
                      </div>
                      <p className="text-xs text-neutral-500 font-mono mt-0.5">{record.assetCode}</p>
                      <p className="text-xs text-neutral-500 mt-1">
                        归还人：{record.returner} | 验收人：{record.acceptor}
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">
                        状态：{RETURN_CONDITIONS.find(c => c.value === record.condition)?.label} - {record.statusNote}
                      </p>
                    </div>
                    <p className="text-xs text-neutral-400 whitespace-nowrap ml-3">{formatDateTime(record.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
