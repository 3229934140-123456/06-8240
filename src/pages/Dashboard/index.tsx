import { useMemo } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Package, Users, Wrench, AlertTriangle, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/store';
import StatusBadge from '@/components/StatusBadge';
import { Link } from 'react-router-dom';
import { formatCurrency, formatNumber, getYearsSince } from '@/utils/helpers';
import { getDepartmentLabel, getCategoryLabel } from '@/utils/constants';
import { formatDate } from '@/utils/helpers';

const COLORS = ['#10b981', '#71717a', '#f59e0b', '#dc2626'];

export default function Dashboard() {
  const assets = useAppStore((s) => s.assets);
  const allBorrowRequests = useAppStore((s) => s.borrowRequests);
  const allScrapRequests = useAppStore((s) => s.scrapRequests);
  const allRepairOrders = useAppStore((s) => s.repairOrders);
  const borrowRequests = allBorrowRequests.filter((r) => r.status === 'pending');
  const scrapRequests = allScrapRequests.filter((r) => r.status === 'pending');
  const repairOrders = allRepairOrders.filter((r) => r.status === 'repairing');

  const stats = useMemo(() => {
    const total = assets.length;
    const inUse = assets.filter((a) => a.status === 'in_use').length;
    const idle = assets.filter((a) => a.status === 'idle').length;
    const repairing = assets.filter((a) => a.status === 'repairing').length;
    const scrapped = assets.filter((a) => a.status === 'scrapped').length;
    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
    const nearDepreciation = assets.filter((a) => a.status !== 'scrapped' && getYearsSince(a.purchaseDate) >= 4).length;
    return { total, inUse, idle, repairing, scrapped, totalValue, nearDepreciation };
  }, [assets]);

  const statusData = [
    { name: '在用', value: stats.inUse },
    { name: '闲置', value: stats.idle },
    { name: '维修中', value: stats.repairing },
    { name: '已报废', value: stats.scrapped },
  ];

  const deptData = useMemo(() => {
    const map: Record<string, number> = {};
    assets.forEach((a) => {
      map[a.department] = (map[a.department] || 0) + 1;
    });
    return Object.entries(map).map(([dept, count]) => ({
      name: getDepartmentLabel(dept as any),
      数量: count,
    }));
  }, [assets]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    assets.forEach((a) => {
      const cat = getCategoryLabel(a.category);
      map[cat] = (map[cat] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, value: count }));
  }, [assets]);

  const recentAssets = assets.slice(-5).reverse();
  const pendingTasks = [
    ...borrowRequests.map((r) => ({ id: r.id, type: '领用申请', asset: r.assetName, applicant: r.applicant, time: r.createdAt, route: '/borrow' })),
    ...scrapRequests.map((r) => ({ id: r.id, type: '报废申请', asset: r.assetName, applicant: r.applicant, time: r.createdAt, route: '/scrap' })),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

  const statCards = [
    { title: '资产总数', value: stats.total, unit: '件', icon: Package, color: 'from-primary-600 to-primary-800', trend: '+12%' },
    { title: '在用资产', value: stats.inUse, unit: '件', icon: Users, color: 'from-success-500 to-success-700', trend: '+5%' },
    { title: '维修中', value: stats.repairing, unit: '件', icon: Wrench, color: 'from-warning-500 to-warning-600', trend: '-2%' },
    { title: '资产总值', value: formatNumber(Math.round(stats.totalValue / 10000)), unit: '万元', icon: TrendingUp, color: 'from-primary-700 to-primary-900', trend: '+8%' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-800 mb-1">仪表盘</h1>
        <p className="text-sm text-neutral-500">欢迎使用企业IT资产全生命周期管理系统</p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {statCards.map((card, idx) => (
          <div key={idx} className={`stat-card bg-gradient-to-br ${card.color}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/80 text-sm">{card.title}</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-bold">{card.value}</span>
                  <span className="text-sm text-white/70">{card.unit}</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-xs text-white/80">
              <TrendingUp className="w-3 h-3" />
              <span>{card.trend}</span>
              <span className="text-white/60 ml-1">较上月</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card col-span-1">
          <div className="card-header">
            <h3 className="font-semibold text-neutral-800">资产状态分布</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-2">
          <div className="card-header">
            <h3 className="font-semibold text-neutral-800">各部门资产分布</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="数量" fill="#3a5d99" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="font-semibold text-neutral-800">待办事项</h3>
            <Link to="/borrow" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
              查看全部 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {pendingTasks.length === 0 ? (
              <div className="p-6 text-center text-neutral-400 text-sm">暂无待办事项</div>
            ) : (
              pendingTasks.map((task) => (
                <Link key={task.id} to={task.route} className="block p-4 hover:bg-neutral-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-800">{task.type}：{task.asset}</p>
                      <p className="text-xs text-neutral-500 mt-1">申请人：{task.applicant}</p>
                    </div>
                    <span className="badge badge-pending"><Clock className="w-3 h-3" /> 待处理</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="font-semibold text-neutral-800">即将折旧到期</h3>
            <div className="flex items-center gap-1 text-xs text-warning-600">
              <AlertTriangle className="w-3.5 h-3.5" />
              {stats.nearDepreciation} 件
            </div>
          </div>
          <div className="divide-y divide-neutral-100">
            {assets.filter((a) => a.status !== 'scrapped' && getYearsSince(a.purchaseDate) >= 4).slice(0, 5).map((asset) => (
              <Link key={asset.id} to={`/assets/${asset.id}`} className="block p-4 hover:bg-neutral-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-800">{asset.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5 font-mono">{asset.code}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={asset.status} />
                    <p className="text-xs text-neutral-400 mt-1">已使用 {getYearsSince(asset.purchaseDate)} 年</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h3 className="font-semibold text-neutral-800">最新录入资产</h3>
            <Link to="/assets" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
              查看全部 <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-neutral-100">
            {recentAssets.map((asset) => (
              <Link key={asset.id} to={`/assets/${asset.id}`} className="block p-4 hover:bg-neutral-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-800">{asset.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {getCategoryLabel(asset.category)} · {asset.model}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={asset.status} />
                    <p className="text-xs text-neutral-400 mt-1">{formatCurrency(asset.value)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-neutral-800">维修中设备</h3>
        </div>
        <div className="card-body">
          {repairOrders.length === 0 ? (
            <div className="py-8 text-center text-neutral-400">暂无维修中的设备</div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>资产编码</th>
                  <th>资产名称</th>
                  <th>故障描述</th>
                  <th>送修日期</th>
                  <th>预估费用</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {repairOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="font-mono text-xs">{order.assetCode}</td>
                    <td>{order.assetName}</td>
                    <td className="text-neutral-600 max-w-xs truncate">{order.faultDescription}</td>
                    <td>{formatDate(order.sendDate)}</td>
                    <td>{formatCurrency(order.estimatedCost)}</td>
                    <td><StatusBadge type="repair" status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
