import { ReactNode, useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, Image, MessageSquare, Settings, 
  LogOut, ChevronLeft, Menu, X
} from 'lucide-react';
import { adminLogout, getDashboardStats, DashboardStats } from '../../lib/admin';

interface AdminLayoutProps {
  activeSection: string;
  onNavigate: (section: string) => void;
  onLogout: () => void;
  children: ReactNode;
  stats: DashboardStats | null;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: '数据看板', icon: LayoutDashboard },
  { id: 'users', label: '用户管理', icon: Users },
  { id: 'works', label: '作品管理', icon: Image },
  { id: 'comments', label: '评论管理', icon: MessageSquare },
  { id: 'settings', label: '系统设置', icon: Settings },
];

export default function AdminLayout({ activeSection, onNavigate, onLogout, children, stats }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-surface-container-low border-r border-outline-variant/20 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-outline-variant/10 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-on-primary text-sm font-bold">观</span>
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-bold text-on-surface">观纹后台</h2>
            <p className="text-xs text-on-surface-variant">管理系统</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  activeSection === item.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-variant/50 hover:text-on-surface'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.id === 'users' && stats && stats.pendingUsers > 0 && (
                  <span className="ml-auto bg-error text-on-error text-[10px] px-1.5 py-0.5 rounded-full">{stats.pendingUsers}</span>
                )}
                {item.id === 'works' && stats && stats.pendingWorks > 0 && (
                  <span className="ml-auto bg-warning text-xs px-1.5 py-0.5 rounded-full">{stats.pendingWorks}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-outline-variant/10">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-on-surface-variant hover:bg-surface-variant/50 hover:text-error transition-colors">
            <LogOut className="w-4 h-4" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-14 bg-surface/95 backdrop-blur-sm border-b border-outline-variant/10 flex items-center px-4 gap-3 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg hover:bg-surface-variant">
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-xs text-on-surface-variant bg-surface-variant px-2 py-1 rounded">管理员</span>
          <div className="flex-1" />
          <ChevronLeft className="w-4 h-4 text-on-surface-variant" />
          <button onClick={onLogout} className="text-xs text-on-surface-variant hover:text-error">退出</button>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}