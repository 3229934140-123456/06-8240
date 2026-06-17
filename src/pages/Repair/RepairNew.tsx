import { useState } from 'react';
import { ArrowLeft, Wrench, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { getCategoryLabel } from '@/utils/constants';
import { formatCurrency } from '@/utils/helpers';
import type { Asset } from '@/types';

export default function RepairNew() {
  const navigate = useNavigate();
  const allAssets = useAppStore((s) => s.assets);
  const createRepairOrder = useAppStore((s) => s.createRepairOrder);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [faultDescription, setFaultDescription] = useState('');
  const [sendDate, setSendDate] = useState(new Date().toISOString().split('T')[0]);
  const [estimatedCost, setEstimatedCost] = useState('');
  const [keyword, setKeyword] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const availableAssets = allAssets.filter(
    (a) => a.status !== 'scrapped' && a.status !== 'repairing'
  );

  const filteredAssets = availableAssets.filter(
    (a) =>
      !keyword ||
      a.name.toLowerCase().includes(keyword.toLowerCase()) ||
      a.code.toLowerCase().includes(keyword.toLowerCase()) ||
      a.model.toLowerCase().includes(keyword.toLowerCase())
  );

  const handleSubmit = () => {
    if (!selectedAsset || !faultDescription || !estimatedCost) {
      alert('请填写完整信息');
      return;
    }
    createRepairOrder({
      assetId: selectedAsset.id,
      faultDescription,
      sendDate,
      estimatedCost: parseFloat(estimatedCost),
    });
    navigate('/repair');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/repair')}
          className="p-2 hover:bg-neutral-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-neutral-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-neutral-800">新建维修工单</h1>
          <p className="text-sm text-neutral-500">填写故障信息并提交维修</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          <div className="card">
            <div className="card-header">
              <Wrench className="w-5 h-5 text-primary-600" />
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
                      请在上方搜索框中输入关键词选择需要维修的资产
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-neutral-50 rounded-lg p-4 space-y-2">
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
                      <span className="text-neutral-500">价值：</span>
                      <span className="text-neutral-800">{formatCurrency(selectedAsset.value)}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">状态：</span>
                      <StatusBadge type="asset" status={selectedAsset.status} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="text-lg font-semibold">维修信息</h2>
            </div>
            <div className="card-body space-y-4">
              <div>
                <label className="label">故障描述 *</label>
                <textarea
                  className="textarea"
                  rows={4}
                  value={faultDescription}
                  onChange={(e) => setFaultDescription(e.target.value)}
                  placeholder="请详细描述设备故障现象..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">送修日期 *</label>
                  <input
                    type="date"
                    className="input"
                    value={sendDate}
                    onChange={(e) => setSendDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">预计维修费用（元）*</label>
                  <input
                    type="number"
                    className="input"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    placeholder="请输入预计费用"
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
                disabled={!selectedAsset || !faultDescription || !estimatedCost}
              >
                <Save className="w-4 h-4" />
                提交维修工单
              </button>
              <button
                onClick={() => navigate('/repair')}
                className="btn-secondary w-full justify-center"
              >
                取消
              </button>
            </div>
          </div>

          <div className="card bg-warning-50 border-warning-200">
            <div className="card-body text-sm text-warning-800">
              <p className="font-semibold mb-2">注意事项：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>提交后资产状态将变更为「维修中」</li>
                <li>维修完成后需填写实际费用和取回日期</li>
                <li>维修记录将自动写入资产生命周期</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
