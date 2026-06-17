import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Undo2,
  Wrench,
  Trash2,
  ClipboardCheck,
  BarChart3,
} from 'lucide-react';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { path: '/assets', icon: Package, label: '资产管理' },
  { path: '/borrow', icon: ClipboardList, label: '领用管理' },
  { path: '/return', icon: Undo2, label: '归还管理' },
  { path: '/repair', icon: Wrench, label: '维修管理' },
  { path: '/scrap', icon: Trash2, label: '报废管理' },
  { path: '/inventory', icon: ClipboardCheck, label: '盘点管理' },
  { path: '/reports', icon: BarChart3, label: '数据分析' },
];

export default function Sidebar() {
  return (
    <aside className="no-print w-64 bg-primary-800 min-h-screen flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-primary-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base">IT资产管理系统</h1>
            <p className="text-primary-300 text-xs">Asset Management</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-primary-700">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white font-medium text-sm">
            管
          </div>
          <div>
            <p className="text-white text-sm font-medium">资产管理员</p>
            <p className="text-primary-300 text-xs">admin@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
