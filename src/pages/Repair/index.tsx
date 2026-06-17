import { useState } from 'react';
import { Plus, Wrench, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { REPAIR_STATUSES } from '@/utils/constants';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/helpers';

export default function RepairList() {
  const navigate = useNavigate();
  const repairOrders = useAppStore((s) => s.repairOrders);
  const updateRepairOrder = useAppStore((s) => s.updateRepairOrder);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [actualCost, setActualCost] = useState('');
  const [repairResult, setRepairResult] = useState('');
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);

  const filtered = repairOrders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    return true;
  });

  const handleComplete = (id: string) => {
    updateRepairOrder(id, {
      status: 'completed',
      actualCost: parseFloat(actualCost) || 0,
      repairResult,
      returnDate,
    });
    setCompletingId(null);
    setActualCost('');
    setRepairResult('');
    setReturnDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 mb-1">维修管理</h1>
          <p className="text-sm text-neutral-500">共 {filtered.length} 条维修工单记录</p>
        </div>
        <button onClick={() => navigate('/repair/new')} className="btn-primary">
          <Plus className="w-4 h-4" />
          新建维修工单
        </button>
      </div>

      <div className="card">
        <div className="card-body flex gap-3 items-end">
          <div>
            <label className="label">维修状态</label>
            <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">全部</option>
              {REPAIR_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>工单编号</th>
                <th>资产信息</th>
                <th>故障描述</th>
                <th>送修日期</th>
                <th>预计费用</th>
                <th>实际费用</th>
                <th>状态</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-neutral-400">暂无数据</td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <>
                    <tr key={order.id}>
                      <td className="w-8">
                        <button
                          onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                          className="p-1 hover:bg-neutral-100 rounded"
                        >
                          {expandedId === order.id ? (
                            <ChevronUp className="w-4 h-4 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-neutral-500" />
                          )}
                        </button>
                      </td>
                      <td className="font-mono text-xs text-primary-700">{order.id.slice(-8).toUpperCase()}</td>
                      <td>
                        <p className="font-medium text-neutral-800">{order.assetName}</p>
                        <p className="text-xs text-neutral-500 font-mono">{order.assetCode}</p>
                      </td>
                      <td className="max-w-xs truncate" title={order.faultDescription}>{order.faultDescription}</td>
                      <td className="text-xs text-neutral-500">{formatDate(order.sendDate)}</td>
                      <td>{formatCurrency(order.estimatedCost)}</td>
                      <td>{order.actualCost !== undefined ? formatCurrency(order.actualCost) : '-'}</td>
                      <td><StatusBadge type="repair" status={order.status} /></td>
                      <td className="text-right">
                        {order.status !== 'completed' && (
                          <button
                            onClick={() => {
                              setCompletingId(order.id);
                              setActualCost(order.estimatedCost.toString());
                              setReturnDate(new Date().toISOString().split('T')[0]);
                            }}
                            className="btn-success btn-sm"
                          >
                            <CheckCircle className="w-3 h-3" />
                            完成维修
                          </button>
                        )}
                      </td>
                    </tr>
                    {expandedId === order.id && (
                      <tr>
                        <td></td>
                        <td colSpan={8} className="bg-neutral-50">
                          <div className="p-4 grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-neutral-500">送修日期：</span>
                              <span className="text-neutral-800">{formatDate(order.sendDate)}</span>
                            </div>
                            <div>
                              <span className="text-neutral-500">取回日期：</span>
                              <span className="text-neutral-800">{order.returnDate ? formatDate(order.returnDate) : '-'}</span>
                            </div>
                            <div>
                              <span className="text-neutral-500">预计费用：</span>
                              <span className="text-neutral-800">{formatCurrency(order.estimatedCost)}</span>
                            </div>
                            <div>
                              <span className="text-neutral-500">实际费用：</span>
                              <span className="text-neutral-800">{order.actualCost !== undefined ? formatCurrency(order.actualCost) : '-'}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-neutral-500">故障描述：</span>
                              <span className="text-neutral-800">{order.faultDescription}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-neutral-500">维修结果：</span>
                              <span className="text-neutral-800">{order.repairResult || '-'}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-neutral-500">创建时间：</span>
                              <span className="text-neutral-800">{formatDateTime(order.createdAt)}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    {completingId === order.id && (
                      <tr>
                        <td></td>
                        <td colSpan={8} className="bg-primary-50">
                          <div className="p-4 space-y-3">
                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <label className="label">实际费用</label>
                                <input
                                  type="number"
                                  className="input"
                                  value={actualCost}
                                  onChange={(e) => setActualCost(e.target.value)}
                                  placeholder="请输入实际维修费用"
                                />
                              </div>
                              <div>
                                <label className="label">取回日期</label>
                                <input
                                  type="date"
                                  className="input"
                                  value={returnDate}
                                  onChange={(e) => setReturnDate(e.target.value)}
                                />
                              </div>
                              <div>
                                <label className="label">维修结果</label>
                                <input
                                  type="text"
                                  className="input"
                                  value={repairResult}
                                  onChange={(e) => setRepairResult(e.target.value)}
                                  placeholder="例如：已更换主板"
                                />
                              </div>
                            </div>
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setCompletingId(null)} className="btn-secondary btn-sm">
                                取消
                              </button>
                              <button onClick={() => handleComplete(order.id)} className="btn-success btn-sm">
                                <CheckCircle className="w-3 h-3" />
                                确认完成
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
