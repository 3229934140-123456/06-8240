import { useState } from 'react';
import { Plus, ClipboardList, Play, FileBarChart, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { DEPARTMENTS, getDepartmentLabel, INVENTORY_TASK_STATUSES } from '@/utils/constants';
import { formatDateTime } from '@/utils/helpers';

export default function InventoryList() {
  const navigate = useNavigate();
  const inventoryTasks = useAppStore((s) => s.inventoryTasks);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showNewTask, setShowNewTask] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskScope, setTaskScope] = useState<'all' | string>('all');
  const [taskCreator, setTaskCreator] = useState('');
  const createInventoryTask = useAppStore((s) => s.createInventoryTask);

  const filtered = inventoryTasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    return true;
  });

  const handleCreateTask = () => {
    if (!taskName || !taskCreator) {
      alert('请填写完整信息');
      return;
    }
    const task = createInventoryTask({
      name: taskName,
      scope: taskScope as 'all' | any,
      creator: taskCreator,
    });
    setShowNewTask(false);
    setTaskName('');
    setTaskScope('all');
    setTaskCreator('');
    navigate(`/inventory/scan/${task.id}`);
  };

  const getScopeLabel = (scope: string) => {
    if (scope === 'all') return '全部部门';
    return getDepartmentLabel(scope as any);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-800 mb-1">盘点管理</h1>
          <p className="text-sm text-neutral-500">共 {filtered.length} 个盘点任务</p>
        </div>
        <button onClick={() => setShowNewTask(true)} className="btn-primary">
          <Plus className="w-4 h-4" />
          新建盘点任务
        </button>
      </div>

      <div className="card">
        <div className="card-body flex gap-3 items-end">
          <div>
            <label className="label">任务状态</label>
            <select className="select w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">全部</option>
              {INVENTORY_TASK_STATUSES.map((s) => (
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
                <th>任务名称</th>
                <th>盘点范围</th>
                <th>创建人</th>
                <th>创建时间</th>
                <th>进度</th>
                <th>状态</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">暂无数据</td>
                </tr>
              ) : (
                filtered.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-primary-600" />
                        <span className="font-medium text-neutral-800">{task.name}</span>
                      </div>
                    </td>
                    <td>{getScopeLabel(task.scope)}</td>
                    <td>{task.creator}</td>
                    <td className="text-xs text-neutral-500">{formatDateTime(task.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-32 h-2 bg-neutral-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-600 rounded-full transition-all"
                            style={{ width: `${task.totalCount > 0 ? (task.scannedCount / task.totalCount) * 100 : 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-neutral-600 font-medium">
                          {task.scannedCount}/{task.totalCount}
                        </span>
                      </div>
                    </td>
                    <td><StatusBadge type="inventory" status={task.status} /></td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {task.status !== 'completed' && (
                          <button
                            onClick={() => navigate(`/inventory/scan/${task.id}`)}
                            className="btn-primary btn-sm"
                          >
                            <Play className="w-3 h-3" />
                            扫码盘点
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/inventory/report/${task.id}`)}
                          className="btn-secondary btn-sm"
                        >
                          <FileBarChart className="w-3 h-3" />
                          差异报告
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewTask && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-[slide-up_0.2s_ease-out]">
            <div className="card-header border-b border-neutral-200">
              <ClipboardList className="w-5 h-5 text-primary-600" />
              <h2 className="text-lg font-semibold">新建盘点任务</h2>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="label">任务名称 *</label>
                <input
                  type="text"
                  className="input"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="例如：2024年Q2资产盘点"
                />
              </div>
              <div>
                <label className="label">盘点范围 *</label>
                <select
                  className="select"
                  value={taskScope}
                  onChange={(e) => setTaskScope(e.target.value)}
                >
                  <option value="all">全部部门</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">创建人 *</label>
                <input
                  type="text"
                  className="input"
                  value={taskCreator}
                  onChange={(e) => setTaskCreator(e.target.value)}
                  placeholder="请输入创建人姓名"
                />
              </div>
            </div>
            <div className="px-5 pb-5 flex justify-end gap-2">
              <button
                onClick={() => setShowNewTask(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleCreateTask}
                className="btn-primary"
                disabled={!taskName || !taskCreator}
              >
                <Plus className="w-4 h-4" />
                创建任务
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
