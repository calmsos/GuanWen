import { useState, useEffect, useCallback } from 'react';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import AdminDashboard from './AdminDashboard';
import AdminUsers from './AdminUsers';
import AdminWorks from './AdminWorks';
import AdminComments from './AdminComments';
import AdminSettings from './AdminSettings';
import { checkAdmin, getDashboardStats, DashboardStats } from '../../lib/admin';
import { supabase } from '../../lib/supabase';

interface AdminPageProps {
  onBack: () => void;
}

export default function AdminPage({ onBack }: AdminPageProps) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    checkAdmin().then(isAdmin => {
      setLoggedIn(isAdmin);
      setChecking(false);
      if (isAdmin) loadStats();
    });
  }, []);

  const loadStats = async () => {
    const s = await getDashboardStats();
    setStats(s);
  };

  const handleLogin = () => {
    setLoggedIn(true);
    loadStats();
  };

  const handleLogout = () => {
    setLoggedIn(false);
    supabase.auth.signOut();
  };

  const refresh = useCallback(() => {
    setRefreshTrigger(t => t + 1);
    loadStats();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-on-surface-variant">验证身份...</div>
      </div>
    );
  }

  if (!loggedIn) {
    return <AdminLogin onLogin={handleLogin} onBack={onBack} />;
  }

  return (
    <AdminLayout activeSection={section} onNavigate={s => { setSection(s); refresh(); }} onLogout={handleLogout} stats={stats}>
      {section === 'dashboard' && stats && <AdminDashboard stats={stats} />}
      {section === 'users' && <AdminUsers refreshTrigger={refreshTrigger} />}
      {section === 'works' && <AdminWorks refreshTrigger={refreshTrigger} />}
      {section === 'comments' && <AdminComments refreshTrigger={refreshTrigger} />}
      {section === 'settings' && <AdminSettings />}
    </AdminLayout>
  );
}