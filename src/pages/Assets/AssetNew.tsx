import { useState } from 'react';
import { ArrowLeft, Save, QrCode, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { useAppStore } from '@/store';
import type { AssetCategory, Department } from '@/types';
import { ASSET_CATEGORIES, DEPARTMENTS, LOCATIONS, getCategoryPrefix } from '@/utils/constants';
import QrCodePrint from '@/components/QrCodePrint';
import { format } from 'date-fns';

export default function AssetNew() {
  const navigate = useNavigate();
  const createAsset = useAppStore((s) => s.createAsset);
  const assets = useAppStore((s) => s.assets);
  const [showQr, setShowQr] = useState(false);
  const [createdAsset, setCreatedAsset] = useState<any>(null);

  const [form, setForm] = useState({
    name: '',
    category: 'computer' as AssetCategory,
    model: '',
    purchaseDate: format(new Date(), 'yyyy-MM-dd'),
    value: '',
    location: LOCATIONS[0],
    department: 'tech' as Department,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const previewCode = `${getCategoryPrefix(form.category)}-${format(new Date(), 'yyyyMMdd')}-${String(assets.length + 1).padStart(4, '0')}`;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = '请输入资产名称';
    if (!form.model.trim()) newErrors.model = '请输入型号';
    if (!form.purchaseDate) newErrors.purchaseDate = '请选择购置日期';
    if (!form.value || parseFloat(form.value) <= 0) newErrors.value = '请输入有效价值';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const asset = createAsset({
      name: form.name,
      category: form.category,
      model: form.model,
      purchaseDate: form.purchaseDate,
      value: parseFloat(form.value),
      location: form.location,
      department: form.department,
    });

    setCreatedAsset(asset);
    setShowQr(true);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <button onClick={() => navigate('/assets')} className="flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回资产列表
      </button>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="card">
            <div className="card-header">
              <h2 className="font-semibold text-neutral-800">资产信息录入</h2>
            </div>
            <form onSubmit={handleSubmit} className="card-body">
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="label label-required">资产名称</label>
                  <input
                    type="text"
                    className={`input ${errors.name ? 'border-danger-500' : ''}`}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="如：ThinkPad X1 Carbon"
                  />
                  {errors.name && <p className="text-xs text-danger-500 mt-1">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="label label-required">资产品类</label>
                  <select
                    className="select"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as AssetCategory })}
                  >
                    {ASSET_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="label label-required">型号</label>
                  <input
                    type="text"
                    className={`input ${errors.model ? 'border-danger-500' : ''}`}
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="如：Gen 11"
                  />
                  {errors.model && <p className="text-xs text-danger-500 mt-1">{errors.model}</p>}
                </div>
                <div className="form-group">
                  <label className="label label-required">购置日期</label>
                  <input
                    type="date"
                    className={`input ${errors.purchaseDate ? 'border-danger-500' : ''}`}
                    value={form.purchaseDate}
                    onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })}
                  />
                  {errors.purchaseDate && <p className="text-xs text-danger-500 mt-1">{errors.purchaseDate}</p>}
                </div>
                <div className="form-group">
                  <label className="label label-required">资产价值（元）</label>
                  <input
                    type="number"
                    className={`input ${errors.value ? 'border-danger-500' : ''}`}
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder="如：8999"
                    step="0.01"
                    min="0"
                  />
                  {errors.value && <p className="text-xs text-danger-500 mt-1">{errors.value}</p>}
                </div>
                <div className="form-group">
                  <label className="label label-required">所属部门</label>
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
                <div className="form-group col-span-2">
                  <label className="label label-required">所在位置</label>
                  <select
                    className="select"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  >
                    {LOCATIONS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="divider" />

              <div className="flex items-center justify-between">
                <p className="text-sm text-neutral-500">
                  <span className="text-danger-500">*</span> 为必填项
                </p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => navigate('/assets')} className="btn-secondary">
                    取消
                  </button>
                  <button type="submit" className="btn-primary">
                    <Save className="w-4 h-4" />
                    保存并生成二维码
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="col-span-1">
          <div className="card sticky top-6">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-primary-600" />
                二维码预览
              </h3>
            </div>
            <div className="card-body">
              <div className="flex flex-col items-center">
                <div className="bg-neutral-50 p-4 rounded-xl border border-dashed border-neutral-300 w-full">
                  <div className="bg-white p-3 rounded-lg shadow-sm flex items-center justify-center">
                    <QRCodeCanvas value={createdAsset ? createdAsset.qrCodeData : previewCode} size={160} level="M" />
                  </div>
                </div>
                <div className="mt-4 text-center w-full">
                  <p className="font-mono text-sm font-bold text-primary-700 mb-1">
                    {createdAsset ? createdAsset.code : previewCode}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {createdAsset ? createdAsset.name : '预览编码'}
                  </p>
                  {!createdAsset && (
                    <p className="text-xs text-neutral-400 mt-2">保存后可正式打印</p>
                  )}
                  {createdAsset && (
                    <button
                      onClick={() => setShowQr(true)}
                      className="btn-primary btn-sm mt-4 w-full"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      打印标签
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showQr && createdAsset && (
        <QrCodePrint
          asset={createdAsset}
          onClose={() => {
            setShowQr(false);
            navigate('/assets');
          }}
        />
      )}
    </div>
  );
}
