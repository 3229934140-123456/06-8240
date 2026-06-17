import { useState } from 'react';
import { Plus, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { DEPARTMENTS, getDepartmentLabel } from '@/utils/constants';
import { formatDateTime } from '@/utils/helpers';

export default function BorrowList() {
  const navigate = useNavigate();
  const borrowRequests = useAppStore((s) => s.borrowRequests);
  const approveBorrowRequest = useAppStore((s) => s.approveBorrowRequest);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const filtered = borrowRequests.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (deptFilter && r.department !== deptFilter) return false;
    return true;
  });

  const handleApprove = (id: string, approved: boolean) => {
    approveBorrowRequest(id, approved, comment || (approved ? '同意申请' : '驳回申请'));
    setApprovingId(null);
    setComment('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 mb-1">领用管理</h1>
          <p className="text-sm text-neutral-500">共 {filtered.length} 条领用申请记录</p>
        </div>
        <button onClick={() => navigate('/borrow/new')} className="btn-primary">
          <Plus className="w-4 h-4" />
          新建领用申请
        </button>
      </div>

      <div className="card">
        <div className="card-body flex gap-3 items-end">
          <div>
            <label className="label">审批状态</label>
            <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">全部</option>
              <option value="pending">待审批</option>
              <option value="approved">已批准</option>
              <option value="rejected">已驳回</option>
            </select>
          </div>
          <div>
            <label className="label">申请部门</label>
            <select className="select w-40" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="">全部</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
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
                <th>申请编号</th>
                <th>资产信息</th>
                <th>申请人</th>
                <th>申请部门</th>
                <th>领用用途</th>
                <th>申请时间</th>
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
                filtered.map((req) => (
                  <>
                    <tr key={req.id}>
                      <td className="w-8">
                        <button
                          onClick={() => setExpandedId(expandedId === req.id ? null : req.id)}
                          className="p-1 hover:bg-neutral-100 rounded"
                        >
                          {expandedId === req.id ? (
                            <ChevronUp className="w-4 h-4 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-neutral-500" />
                          )}
                        </button>
                      </td>
                      <td className="font-mono text-xs text-primary-700">{req.id.slice(-8).toUpperCase()}</td>
                      <td>
                        <p className="font-medium text-neutral-800">{req.assetName}</p>
                        <p className="text-xs text-neutral-500 font-mono">{req.assetCode}</p>
                      </td>
                      <td>{req.applicant}</td>
                      <td>{getDepartmentLabel(req.department)}</td>
                      <td className="max-w-xs truncate" title={req.purpose}>{req.purpose}</td>
                      <td className="text-xs text-neutral-500">{formatDateTime(req.createdAt)}</td>
                      <td><StatusBadge type="approval" status={req.status} /></td>
                      <td className="text-right">
                        {req.status === 'pending' && (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                setApprovingId(req.id);
                                setComment('同意申请');
                              }}
                              className="btn-success btn-sm"
                            >
                              <Check className="w-3 h-3" />
                              批准
                            </button>
                            <button
                              onClick={() => {
                                setApprovingId(req.id);
                                setComment('');
                              }}
                              className="btn-danger btn-sm"
                            >
                              <X className="w-3 h-3" />
                              驳回
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {expandedId === req.id && (
                      <tr>
                        <td></td>
                        <td colSpan={8} className="bg-neutral-50">
                          <div className="p-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="text-neutral-500">审批人：</span>
                                <span className="text-neutral-800">{req.approver || '-'}</span>
                              </div>
                              <div>
                                <span className="text-neutral-500">审批时间：</span>
                                <span className="text-neutral-800">{req.approvedAt ? formatDateTime(req.approvedAt) : '-'}</span>
                              </div>
                              <div className="col-span-2">
                                <span className="text-neutral-500">审批意见：</span>
                                <span className="text-neutral-800">{req.approvalComment || '-'}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    {approvingId === req.id && (
                      <tr>
                        <td></td>
                        <td colSpan={8} className="bg-primary-50">
                          <div className="p-4">
                            <label className="label">审批意见</label>
                            <textarea
                              className="textarea mb-3"
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="请输入审批意见"
                            />
                            <div className="flex justify-end gap-2">
                              <button onClick={() => setApprovingId(null)} className="btn-secondary btn-sm">
                                取消
                              </button>
                              <button onClick={() => handleApprove(req.id, true)} className="btn-success btn-sm">
                                确认批准
                              </button>
                              <button onClick={() => handleApprove(req.id, false)} className="btn-danger btn-sm">
                                确认驳回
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
