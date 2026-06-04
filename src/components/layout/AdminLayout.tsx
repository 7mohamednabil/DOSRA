import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Store, ShieldAlert, Settings } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Merchants', path: '/admin/merchants', icon: Store },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Reports', path: '/admin/reports', icon: ShieldAlert },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-neutral-100 dark:bg-neutral-900">
      <aside className="w-64 flex-col hidden md:flex bg-white dark:bg-neutral-800 border-r border-neutral-200 dark:border-neutral-800">
        <div className="h-20 flex items-center px-6 border-b border-neutral-200 dark:border-neutral-800">
          <div className="w-10 h-10 bg-neutral-900 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-neutral-900 font-bold text-lg mr-3">D</div>
          <span className="text-xl font-bold tracking-tight">Admin System</span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={cn(
                  "w-full flex items-center px-4 py-3 rounded-xl transition-colors",
                  isActive ? "bg-primary text-white" : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                )}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.name}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
