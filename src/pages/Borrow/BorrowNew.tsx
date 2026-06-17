import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store';
import type { Department } from '@/types';
import { DEPARTMENTS, getCategoryLabel, getDepartmentLabel, getStatusLabel } from '@/utils/constants';
import { formatCurrency } from '@/utils/helpers';

export default function BorrowNew() {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedAssetId = (location.state as any)?.assetId;
  const allAssets = useAppStore((s) => s.assets);
  const createBorrowRequest = useAppStore((s) => s.createBorrowRequest);

  const idleAssets = allAssets.filter((a) => a.status === 'idle');

  const [form, setForm] = useState({
    assetId: preselectedAssetId || '',
    applicant: '',
    department: 'tech' as Department,
    purpose: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedAsset = idleAssets.find((a) => a.id === form.assetId);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.assetId) newErrors.assetId = '请选择资产';
    if (!form.applicant.trim()) newErrors.applicant = '请输入申请人';
    if (!form.purpose.trim()) newErrors.purpose = '请填写领用用途';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    createBorrowRequest({
      assetId: form.assetId,
      applicant: form.applicant,
      department: form.department,
      purpose: form.purpose,
    });

    alert('领用申请已提交，等待部门审批');
    navigate('/borrow');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate('/borrow')} className="flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回领用列表
      </button>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-neutral-800">新建领用申请</h2>
        </div>
        <form onSubmit={handleSubmit} className="card-body">
          <div className="form-group">
            <label className="label label-required">选择资产</label>
            <select
              className={`select ${errors.assetId ? 'border-danger-500' : ''}`}
              value={form.assetId}
              onChange={(e) => setForm({ ...form, assetId: e.target.value })}
            >
              <option value="">请选择要领用的资产（仅显示闲置状态）</option>
              {idleAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.code} - {a.name} ({a.model})
                </option>
              ))}
            </select>
            {errors.assetId && <p className="text-xs text-danger-500 mt-1">{errors.assetId}</p>}
          </div>

          {selectedAsset && (
            <div className="bg-primary-50 rounded-lg p-4 mb-5 border border-primary-100">
              <h4 className="font-medium text-neutral-800 mb-2">资产信息预览</h4>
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
                  <span className="text-neutral-500">品类：</span>
                  <span className="text-neutral-800">{getCategoryLabel(selectedAsset.category)}</span>
                </div>
                <div>
                  <span className="text-neutral-500">型号：</span>
                  <span className="text-neutral-800">{selectedAsset.model}</span>
                </div>
                <div>
                  <span className="text-neutral-500">所在位置：</span>
                  <span className="text-neutral-800">{selectedAsset.location}</span>
                </div>
                <div>
                  <span className="text-neutral-500">资产价值：</span>
                  <span className="font-mono text-neutral-800">{formatCurrency(selectedAsset.value)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label label-required">申请人</label>
              <input
                type="text"
                className={`input ${errors.applicant ? 'border-danger-500' : ''}`}
                value={form.applicant}
                onChange={(e) => setForm({ ...form, applicant: e.target.value })}
                placeholder="请输入申请人姓名"
              />
              {errors.applicant && <p className="text-xs text-danger-500 mt-1">{errors.applicant}</p>}
            </div>
            <div className="form-group">
              <label className="label label-required">申请部门</label>
              <select
                className="select"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value as Department })}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="label label-required">领用用途</label>
            <textarea
              className={`textarea ${errors.purpose ? 'border-danger-500' : ''}`}
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="请详细描述领用用途和使用场景"
              rows={4}
            />
            {errors.purpose && <p className="text-xs text-danger-500 mt-1">{errors.purpose}</p>}
          </div>

          <div className="divider" />

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/borrow')} className="btn-secondary">
              取消
            </button>
            <button type="submit" className="btn-primary">
              <Save className="w-4 h-4" />
              提交申请
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
