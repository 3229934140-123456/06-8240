import { useState } from 'react';
import { ArrowLeft, Trash2, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { getCategoryLabel, getDepartmentLabel } from '@/utils/constants';
import { formatCurrency, formatDate, getYearsSince } from '@/utils/helpers';
import type { Asset } from '@/types';

const DISPOSAL_METHODS = [
  '回收变卖',
  '捐赠',
  '销毁处理',
  '退回供应商',
  '内部转移',
  '其他',
];

export default function ScrapNew() {
  const navigate = useNavigate();
  const allAssets = useAppStore((s) => s.assets);
  const createScrapRequest = useAppStore((s) => s.createScrapRequest);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [reason, setReason] = useState('');
  const [disposalMethod, setDisposalMethod] = useState('');
  const [applicant, setApplicant] = useState('');
  const [keyword, setKeyword] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const availableAssets = allAssets.filter(
    (a) => a.status !== 'scrapped'
  );

  const filteredAssets = availableAssets.filter(
    (a) =>
      !keyword ||
      a.name.toLowerCase().includes(keyword.toLowerCase()) ||
      a.code.toLowerCase().includes(keyword.toLowerCase()) ||
      a.model.toLowerCase().includes(keyword.toLowerCase())
  );

  const handleSubmit = () => {
    if (!selectedAsset || !reason || !disposalMethod || !applicant) {
      alert('请填写完整信息');
      return;
    }
    createScrapRequest({
      assetId: selectedAsset.id,
      reason,
      disposalMethod,
      applicant,
    });
    navigate('/scrap');
  };

  const getDepreciationWarning = (asset: Asset) => {
    const years = getYearsSince(asset.purchaseDate);
    if (years >= 5) return { level: 'danger', text: `已使用 ${years.toFixed(1)} 年，超过折旧年限（5年）` };
    if (years >= 4) return { level: 'warning', text: `已使用 ${years.toFixed(1)} 年，即将到达折旧年限` };
    return { level: 'normal', text: `已使用 ${years.toFixed(1)} 年` };
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/scrap')}
          className="p-2 hover:bg-neutral-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">新建报废申请</h1>
          <p className="text-sm text-neutral-500">提交资产报废申请并等待审批</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          <div className="card">
            <div className="card-header">
              <Trash2 className="w-5 h-5 text-danger-600" />
              <h2 className="text-lg font-semibold">选择资产</h2>
            </div>
            <div className="card-body space-y-4">
              {!selectedAsset ? (
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      className="input"
                      placeholder="搜索资产编号、名称或型号..."
                      value={keyword}
                      onChange={(e) => {
                        setKeyword(e.target.value);
                        setShowSearch(true);
                      }}
                      onFocus={() => setShowSearch(true)}
                    />
                    {showSearch && keyword && (
                      <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                        {filteredAssets.length === 0 ? (
                          <div className="p-4 text-center text-neutral-400">未找到匹配的资产</div>
                        ) : (
                          filteredAssets.slice(0, 10).map((asset) => (
                            <button
                              key={asset.id}
                              onClick={() => {
                                setSelectedAsset(asset);
                                setShowSearch(false);
                                setKeyword('');
                              }}
                              className="w-full text-left p-3 hover:bg-neutral-50 border-b border-neutral-100 last:border-b-0"
                            >
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium text-neutral-800">{asset.name}</p>
                                  <p className="text-xs text-neutral-500 font-mono">{asset.code}</p>
                                </div>
                                <StatusBadge type="asset" status={asset.status} />
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                  {!keyword && (
                    <div className="text-sm text-neutral-500 text-center py-8">
                      请在上方搜索框中输入关键词选择需要报废的资产
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-neutral-800 text-lg">{selectedAsset.name}</p>
                      <p className="text-sm text-neutral-500 font-mono">{selectedAsset.code}</p>
                    </div>
                    <button
                      onClick={() => setSelectedAsset(null)}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      更换
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-sm pt-2">
                    <div>
                      <span className="text-neutral-500">品类：</span>
                      <span className="text-neutral-800">{getCategoryLabel(selectedAsset.category)}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">型号：</span>
                      <span className="text-neutral-800">{selectedAsset.model}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">所在部门：</span>
                      <span className="text-neutral-800">{getDepartmentLabel(selectedAsset.department)}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">状态：</span>
                      <StatusBadge type="asset" status={selectedAsset.status} />
                    </div>
                    <div>
                      <span className="text-neutral-500">购置日期：</span>
                      <span className="text-neutral-800">{formatDate(selectedAsset.purchaseDate)}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">原值：</span>
                      <span className="text-neutral-800">{formatCurrency(selectedAsset.value)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-neutral-500">使用年限：</span>
                      <span className={`font-semibold ${
                        getDepreciationWarning(selectedAsset).level === 'danger'
                          ? 'text-danger-600'
                          : getDepreciationWarning(selectedAsset).level === 'warning'
                          ? 'text-warning-600'
                          : 'text-neutral-800'
                      }`}>
                        {getDepreciationWarning(selectedAsset).text}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">报废信息</h2>
            </div>
            <div className="card-body space-y-4">
              <div>
                <label className="label">报废原因 *</label>
                <textarea
                  className="textarea"
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="请详细说明报废原因（如：到达折旧年限、设备损毁、性能不足等）..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">处置方式 *</label>
                  <select
                    className="select"
                    value={disposalMethod}
                    onChange={(e) => setDisposalMethod(e.target.value)}
                  >
                    <option value="">请选择处置方式</option>
                    {DISPOSAL_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">申请人 *</label>
                  <input
                    type="text"
                    className="input"
                    value={applicant}
                    onChange={(e) => setApplicant(e.target.value)}
                    placeholder="请输入申请人姓名"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">操作</h2>
            </div>
            <div className="card-body space-y-3">
              <button
                onClick={handleSubmit}
                className="btn-primary w-full justify-center"
                disabled={!selectedAsset || !reason || !disposalMethod || !applicant}
              >
                <Save className="w-4 h-4" />
                提交报废申请
              </button>
              <button
                onClick={() => navigate('/scrap')}
                className="btn-secondary w-full justify-center"
              >
                取消
              </button>
            </div>
          </div>

          <div className="card bg-danger-50 border-danger-200">
            <div className="card-body text-sm text-danger-800">
              <p className="font-semibold mb-2">注意事项：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>报废需经审批人审批后方可生效</li>
                <li>批准后资产状态将变更为「已报废」</li>
                <li>请如实填写报废原因和处置方式</li>
                <li>报废记录将永久保存在系统中</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
