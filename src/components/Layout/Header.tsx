import { Bell, Search, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store';
import { useLocation } from 'react-router-dom';

const pageTitles: Record<string, string> = {
  '/': '仪表盘',
  '/assets': '资产管理',
  '/assets/new': '新增资产',
  '/borrow': '领用管理',
  '/borrow/new': '新建领用申请',
  '/return': '归还管理',
  '/repair': '维修管理',
  '/repair/new': '新建维修工单',
  '/scrap': '报废管理',
  '/inventory': '盘点管理',
  '/reports': '数据分析',
};

export default function Header() {
  const location = useLocation();
  const pathKey = Object.keys(pageTitles).find(
    (key) => location.pathname === key || location.pathname.startsWith(key + '/')
  );
  const title = pathKey ? pageTitles[pathKey] : '资产管理系统';
  const initMockData = useAppStore((s) => s.initMockData);

  const handleReset = () => {
    if (confirm('确定要重置所有数据吗？此操作不可恢复。')) {
      localStorage.removeItem('asset-mgmt-storage');
      window.location.reload();
    }
  };

  return (
    <header className="no-print h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-neutral-800">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="搜索资产编码..."
            className="input-sm input pl-9 w-56"
          />
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('asset-mgmt-storage');
            initMockData();
            window.location.reload();
          }}
          className="btn-secondary btn-sm"
          title="重置数据"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button className="relative p-2 rounded-lg hover:bg-neutral-100 transition-colors">
          <Bell className="w-5 h-5 text-neutral-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
        </button>
      </div>
    </header>
  );
}
