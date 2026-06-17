import { useState } from 'react';
import { ArrowLeft, QrCode, Clock, User, MapPin, Calendar, DollarSign, Building2, Tag, Wrench, ArrowRightLeft, Trash2 } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import QrCodePrint from '@/components/QrCodePrint';
import { ASSET_CATEGORIES, DEPARTMENTS, LIFECYCLE_TYPES, getCategoryLabel, getDepartmentLabel } from '@/utils/constants';
import { formatCurrency, formatDate, formatDateTime, getYearsSince } from '@/utils/helpers';

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const allAssets = useAppStore((s) => s.assets);
  const allLifecycleRecords = useAppStore((s) => s.lifecycleRecords);
  const createBorrowRequest = useAppStore((s) => s.createBorrowRequest);
  const createReturnRecord = useAppStore((s) => s.createReturnRecord);
  const createRepairOrder = useAppStore((s) => s.createRepairOrder);
  const createScrapRequest = useAppStore((s) => s.createScrapRequest);

  const asset = id ? allAssets.find((a) => a.id === id) : undefined;
  const lifecycleRecords = id ? (allLifecycleRecords[id] || []) : [];
  const [showQr, setShowQr] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  if (!asset) {
    return (
      <div className="text-center py-20">
        <p className="text-neutral-500 mb-4">资产不存在</p>
        <Link to="/assets" className="btn-primary">返回列表</Link>
      </div>
    );
  }

  const handleBorrow = () => {
    if (!formData.applicant || !formData.purpose) {
      alert('请填写完整领用信息');
      return;
    }
    createBorrowRequest({
      assetId: asset.id,
      applicant: formData.applicant,
      department: asset.department,
      purpose: formData.purpose,
    });
    alert('领用申请已提交，等待审批');
    setActiveAction(null);
    setFormData({});
  };

  const handleReturn = () => {
    if (!formData.returner || !formData.statusNote) {
      alert('请填写完整归还信息');
      return;
    }
    createReturnRecord({
      assetId: asset.id,
      returner: formData.returner,
      condition: formData.condition || 'good',
      statusNote: formData.statusNote,
      acceptor: '资产管理员',
    });
    alert('归还登记成功，资产状态已更新');
    setActiveAction(null);
    setFormData({});
    navigate(0);
  };

  const handleRepair = () => {
    if (!formData.faultDescription || !formData.estimatedCost) {
      alert('请填写完整维修信息');
      return;
    }
    createRepairOrder({
      assetId: asset.id,
      faultDescription: formData.faultDescription,
      sendDate: new Date().toISOString().split('T')[0],
      estimatedCost: parseFloat(formData.estimatedCost),
    });
    alert('维修工单已创建');
    setActiveAction(null);
    setFormData({});
    navigate(0);
  };

  const handleScrap = () => {
    if (!formData.reason || !formData.disposalMethod) {
      alert('请填写完整报废信息');
      return;
    }
    createScrapRequest({
      assetId: asset.id,
      reason: formData.reason,
      disposalMethod: formData.disposalMethod,
      applicant: '资产管理员',
    });
    alert('报废申请已提交，等待审批');
    setActiveAction(null);
    setFormData({});
  };

  const infoItems = [
    { icon: Tag, label: '资产编码', value: asset.code, mono: true },
    { icon: Building2, label: '资产品类', value: getCategoryLabel(asset.category) },
    { icon: Tag, label: '型号', value: asset.model },
    { icon: Calendar, label: '购置日期', value: formatDate(asset.purchaseDate) },
    { icon: DollarSign, label: '资产价值', value: formatCurrency(asset.value) },
    { icon: Clock, label: '已使用年限', value: `${getYearsSince(asset.purchaseDate)} 年` },
    { icon: MapPin, label: '所在位置', value: asset.location },
    { icon: Building2, label: '所属部门', value: getDepartmentLabel(asset.department) },
    { icon: User, label: '当前领用人', value: asset.currentUser || '无' },
    { icon: Calendar, label: '领用时间', value: asset.borrowDate ? formatDate(asset.borrowDate) : '无' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/assets')} className="flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-600 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          返回资产列表
        </button>
        <div className="flex gap-2">
          {asset.status === 'idle' && (
            <button onClick={() => setActiveAction('borrow')} className="btn-primary btn-sm">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              申请领用
            </button>
          )}
          {asset.status === 'in_use' && (
            <button onClick={() => setActiveAction('return')} className="btn-success btn-sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              归还登记
            </button>
          )}
          {(asset.status === 'idle' || asset.status === 'in_use') && (
            <button onClick={() => setActiveAction('repair')} className="btn-warning btn-sm">
              <Wrench className="w-3.5 h-3.5" />
              送修
            </button>
          )}
          {asset.status !== 'scrapped' && (
            <button onClick={() => setActiveAction('scrap')} className="btn-danger btn-sm">
              <Trash2 className="w-3.5 h-3.5" />
              申请报废
            </button>
          )}
          <button onClick={() => setShowQr(true)} className="btn-secondary btn-sm">
            <QrCode className="w-3.5 h-3.5" />
            二维码
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                  {ASSET_CATEGORIES.find((c) => c.value === asset.category)?.label?.charAt(0)}
                </div>
                <div>
                  <h2 className="font-semibold text-lg text-neutral-800">{asset.name}</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-xs text-neutral-500">{asset.code}</span>
                    <StatusBadge status={asset.status} />
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {infoItems.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 py-2 border-b border-neutral-100 last:border-0">
                    <item.icon className="w-4 h-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-neutral-500">{item.label}</p>
                      <p className={`text-sm text-neutral-800 mt-0.5 ${item.mono ? 'font-mono' : ''}`}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800">生命周期记录</h3>
            </div>
            <div className="card-body">
              <div className="relative">
                <div className="absolute left-[11px] top-2 bottom-2 w-px bg-neutral-200" />
                <div className="space-y-4">
                  {lifecycleRecords.map((record) => {
                    const typeInfo = LIFECYCLE_TYPES.find((t) => t.value === record.type);
                    return (
                      <div key={record.id} className="relative flex gap-4 pl-8">
                        <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-primary-500 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-primary-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-neutral-800">{typeInfo?.label}</span>
                            <span className="text-xs text-neutral-400">{formatDateTime(record.createdAt)}</span>
                          </div>
                          <p className="text-sm text-neutral-600 mt-1">{record.description}</p>
                          <p className="text-xs text-neutral-400 mt-1">操作人：{record.operator}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 space-y-5">
          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800">快捷操作</h3>
            </div>
            <div className="card-body space-y-3">
              {asset.status === 'idle' && (
                <Link to="/borrow/new" state={{ assetId: asset.id }} className="btn-primary w-full">
                  <ArrowRightLeft className="w-4 h-4" />
                  申请领用
                </Link>
              )}
              {asset.status === 'in_use' && (
                <Link to="/return" state={{ assetId: asset.id }} className="btn-success w-full">
                  <ArrowLeft className="w-4 h-4" />
                  立即归还
                </Link>
              )}
              <Link to="/repair/new" state={{ assetId: asset.id }} className="btn-warning w-full">
                <Wrench className="w-4 h-4" />
                创建维修工单
              </Link>
              <Link to="/scrap" state={{ assetId: asset.id }} className="btn-danger w-full">
                <Trash2 className="w-4 h-4" />
                申请报废
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showQr && <QrCodePrint asset={asset} onClose={() => setShowQr(false)} />}

      {activeAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-[480px] animate-slide-up max-h-[90vh] overflow-auto">
            <div className="card-header">
              <h3 className="font-semibold text-neutral-800">
                {activeAction === 'borrow' && '领用申请'}
                {activeAction === 'return' && '归还登记'}
                {activeAction === 'repair' && '送修登记'}
                {activeAction === 'scrap' && '报废申请'}
              </h3>
            </div>
            <div className="card-body">
              <div className="bg-neutral-50 rounded-lg p-3 mb-4">
                <p className="text-sm font-medium text-neutral-800">{asset.name}</p>
                <p className="text-xs text-neutral-500 font-mono mt-0.5">{asset.code}</p>
              </div>

              {activeAction === 'borrow' && (
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="label label-required">申请人</label>
                    <input type="text" className="input" value={formData.applicant || ''} onChange={(e) => setFormData({ ...formData, applicant: e.target.value })} placeholder="请输入申请人姓名" />
                  </div>
                  <div className="form-group">
                    <label className="label label-required">申请部门</label>
                    <select className="select" value={formData.department || asset.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })}>
                      {DEPARTMENTS.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label label-required">领用用途</label>
                    <textarea className="textarea" value={formData.purpose || ''} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} placeholder="请详细描述领用用途" />
                  </div>
                </div>
              )}

              {activeAction === 'return' && (
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="label label-required">归还人</label>
                    <input type="text" className="input" value={formData.returner || ''} onChange={(e) => setFormData({ ...formData, returner: e.target.value })} placeholder="请输入归还人姓名" />
                  </div>
                  <div className="form-group">
                    <label className="label label-required">资产状态</label>
                    <select className="select" value={formData.condition || 'good'} onChange={(e) => setFormData({ ...formData, condition: e.target.value })}>
                      <option value="excellent">优秀 - 完好无损</option>
                      <option value="good">良好 - 轻微使用痕迹</option>
                      <option value="fair">一般 - 外观磨损但功能正常</option>
                      <option value="poor">较差 - 需要维修或更换部件</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="label label-required">状态说明</label>
                    <textarea className="textarea" value={formData.statusNote || ''} onChange={(e) => setFormData({ ...formData, statusNote: e.target.value })} placeholder="请详细描述资产当前状态" />
                  </div>
                </div>
              )}

              {activeAction === 'repair' && (
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="label label-required">故障描述</label>
                    <textarea className="textarea" value={formData.faultDescription || ''} onChange={(e) => setFormData({ ...formData, faultDescription: e.target.value })} placeholder="请详细描述故障情况" />
                  </div>
                  <div className="form-group">
                    <label className="label label-required">预估维修费用（元）</label>
                    <input type="number" className="input" value={formData.estimatedCost || ''} onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })} placeholder="请输入预估费用" min="0" step="0.01" />
                  </div>
                </div>
              )}

              {activeAction === 'scrap' && (
                <div className="space-y-4">
                  <div className="form-group">
                    <label className="label label-required">报废原因</label>
                    <textarea className="textarea" value={formData.reason || ''} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} placeholder="请详细描述报废原因" />
                  </div>
                  <div className="form-group">
                    <label className="label label-required">处置方式</label>
                    <select className="select" value={formData.disposalMethod || ''} onChange={(e) => setFormData({ ...formData, disposalMethod: e.target.value })}>
                      <option value="">请选择</option>
                      <option value="回收处理">回收处理</option>
                      <option value="变卖处置">变卖处置</option>
                      <option value="捐赠">捐赠</option>
                      <option value="销毁">销毁</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-end mt-6">
                <button onClick={() => setActiveAction(null)} className="btn-secondary">
                  取消
                </button>
                <button
                  onClick={() => {
                    if (activeAction === 'borrow') handleBorrow();
                    if (activeAction === 'return') handleReturn();
                    if (activeAction === 'repair') handleRepair();
                    if (activeAction === 'scrap') handleScrap();
                  }}
                  className="btn-primary"
                >
                  确认提交
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
