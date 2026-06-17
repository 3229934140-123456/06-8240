import { useState, useMemo } from 'react';
import { Plus, Download, QrCode, Eye, Filter } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import QrCodePrint from '@/components/QrCodePrint';
import type { Asset, AssetCategory, AssetStatus, Department } from '@/types';
import { ASSET_CATEGORIES, ASSET_STATUSES, DEPARTMENTS, LOCATIONS, getCategoryLabel, getDepartmentLabel } from '@/utils/constants';
import { formatCurrency, formatDate } from '@/utils/helpers';
import { exportToCSV } from '@/utils/export';

export default function AssetList() {
  const navigate = useNavigate();
  const allAssets = useAppStore((s) => s.assets);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<AssetCategory | ''>('');
  const [status, setStatus] = useState<AssetStatus | ''>('');
  const [department, setDepartment] = useState<Department | ''>('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [qrAsset, setQrAsset] = useState<Asset | null>(null);

  const assets = useMemo(() => {
    return allAssets.filter((a) => {
      if (keyword && !a.name.toLowerCase().includes(keyword.toLowerCase()) && !a.code.toLowerCase().includes(keyword.toLowerCase()) && !a.model.toLowerCase().includes(keyword.toLowerCase())) return false;
      if (category && a.category !== category) return false;
      if (status && a.status !== status) return false;
      if (department && a.department !== department) return false;
      if (location && a.location !== location) return false;
      if (startDate && a.purchaseDate < startDate) return false;
      if (endDate && a.purchaseDate > endDate) return false;
      return true;
    });
  }, [allAssets, keyword, category, status, department, location, startDate, endDate]);

  const handleExport = () => {
    const exportData = assets.map((a) => ({
      资产编码: a.code,
      资产名称: a.name,
      品类: getCategoryLabel(a.category),
      型号: a.model,
      状态: ASSET_STATUSES.find((s) => s.value === a.status)?.label,
      所在部门: getDepartmentLabel(a.department),
      所在位置: a.location,
      当前领用人: a.currentUser || '-',
      领用时间: a.borrowDate || '-',
      购置日期: a.purchaseDate,
      价值: a.value,
    }));
    exportToCSV(exportData, `资产列表_${formatDate(new Date())}`);
  };

  const resetFilters = () => {
    setKeyword('');
    setCategory('');
    setStatus('');
    setDepartment('');
    setLocation('');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 mb-1">资产管理</h1>
          <p className="text-sm text-neutral-500">共 {assets.length} 条资产记录</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary">
            <Filter className="w-4 h-4" />
            {showFilters ? '收起筛选' : '展开筛选'}
          </button>
          <button onClick={handleExport} className="btn-secondary">
            <Download className="w-4 h-4" />
            导出
          </button>
          <button onClick={() => navigate('/assets/new')} className="btn-primary">
            <Plus className="w-4 h-4" />
            新增资产
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="card animate-slide-up">
          <div className="card-body">
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="label">关键词搜索</label>
                <input
                  type="text"
                  className="input"
                  placeholder="编码/名称/型号"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <div>
                <label className="label">资产品类</label>
                <select className="select" value={category} onChange={(e) => setCategory(e.target.value as any)}>
                  <option value="">全部</option>
                  {ASSET_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">资产状态</label>
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                  <option value="">全部</option>
                  {ASSET_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">所属部门</label>
                <select className="select" value={department} onChange={(e) => setDepartment(e.target.value as any)}>
                  <option value="">全部</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">所在位置</label>
                <select className="select" value={location} onChange={(e) => setLocation(e.target.value)}>
                  <option value="">全部</option>
                  {LOCATIONS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">购置日期（起）</label>
                <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div>
                <label className="label">购置日期（止）</label>
                <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div className="flex items-end gap-2">
                <button onClick={resetFilters} className="btn-secondary flex-1">重置</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>资产编码</th>
                <th>资产名称</th>
                <th>品类</th>
                <th>型号</th>
                <th>状态</th>
                <th>部门</th>
                <th>位置</th>
                <th>领用人</th>
                <th>购置日期</th>
                <th>价值</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-neutral-400">暂无数据</td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id}>
                    <td className="font-mono text-xs text-primary-700 font-semibold">{asset.code}</td>
                    <td className="font-medium text-neutral-800">{asset.name}</td>
                    <td>{getCategoryLabel(asset.category)}</td>
                    <td className="text-neutral-500">{asset.model}</td>
                    <td><StatusBadge status={asset.status} /></td>
                    <td>{getDepartmentLabel(asset.department)}</td>
                    <td className="text-neutral-500 text-xs">{asset.location}</td>
                    <td>{asset.currentUser || <span className="text-neutral-400">-</span>}</td>
                    <td className="text-neutral-500">{formatDate(asset.purchaseDate)}</td>
                    <td className="font-mono text-xs">{formatCurrency(asset.value)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setQrAsset(asset)}
                          className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-primary-600 transition-colors"
                          title="二维码"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/assets/${asset.id}`}
                          className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500 hover:text-primary-600 transition-colors"
                          title="详情"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {qrAsset && <QrCodePrint asset={qrAsset} onClose={() => setQrAsset(null)} />}
    </div>
  );
}
