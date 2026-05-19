import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, Image, MessageSquare, AlertTriangle, TrendingUp, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { getWeeklyTrend } from '../../lib/admin';

interface DashboardStats {
  totalUsers: number; pendingUsers: number; activeUsers: number; bannedUsers: number;
  totalWorks: number; pendingWorks: number; offlineWorks: number;
  totalComments: number; pendingComments: number;
  weeklyViolations: { works: number; comments: number; bans: number };
}

interface DashboardProps { stats: DashboardStats; }

export default function AdminDashboard({ stats }: DashboardProps) {
  const [weeklyTrend, setWeeklyTrend] = useState<{ date: string; count: number }[]>([]);
  const maxTrend = Math.max(...weeklyTrend.map(d => d.count), 1);

  useEffect(() => {
    getWeeklyTrend().then(setWeeklyTrend);
  }, []);

  const cards = [
    { label: '总用户', value: stats.totalUsers, icon: Users, color: 'bg-primary/10 text-primary' },
    { label: '待审核用户', value: stats.pendingUsers, icon: CheckCircle, color: 'bg-warning/10 text-warning' },
    { label: '封禁用户', value: stats.bannedUsers, icon: XCircle, color: 'bg-error/10 text-error' },
    { label: '总作品', value: stats.totalWorks, icon: Image, color: 'bg-primary/10 text-primary' },
    { label: '待审核作品', value: stats.pendingWorks, icon: AlertTriangle, color: 'bg-warning/10 text-warning' },
    { label: '已下架作品', value: stats.offlineWorks, icon: XCircle, color: 'bg-error/10 text-error' },
    { label: '总评论', value: stats.totalComments, icon: MessageSquare, color: 'bg-primary/10 text-primary' },
    { label: '待审核评论', value: stats.pendingComments, icon: AlertTriangle, color: 'bg-warning/10 text-warning' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-headline text-on-surface">数据看板</h1>
        <span className="text-xs text-on-surface-variant">
          本周新增: <strong className="text-primary">{weeklyTrend.reduce((s, d) => s + d.count, 0)}</strong> 用户
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}
              className="bg-surface-container-low rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-on-surface-variant">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-on-surface">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 注册趋势 */}
        <div className="md:col-span-2 bg-surface-container-low rounded-xl p-4">
          <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" /> 近7日注册趋势
          </h3>
          <div className="flex items-end gap-2 h-32">
            {weeklyTrend.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-primary/60 hover:bg-primary transition-colors"
                  style={{ height: `${(d.count / maxTrend) * 100}%`, minHeight: d.count > 0 ? '8px' : '2px' }}
                />
                <span className="text-[10px] text-on-surface-variant">{d.date}</span>
                <span className="text-[10px] font-bold text-on-surface">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 待处理 */}
        <div className="bg-surface-container-low rounded-xl p-4">
          <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning" /> 待处理审核
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-surface-variant rounded-lg">
              <span className="text-sm text-on-surface">待审核用户</span>
              <span className={`text-lg font-bold ${stats.pendingUsers > 0 ? 'text-warning' : 'text-on-surface-variant'}`}>{stats.pendingUsers}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-surface-variant rounded-lg">
              <span className="text-sm text-on-surface">待审核作品</span>
              <span className={`text-lg font-bold ${stats.pendingWorks > 0 ? 'text-warning' : 'text-on-surface-variant'}`}>{stats.pendingWorks}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-surface-variant rounded-lg">
              <span className="text-sm text-on-surface">待审核评论</span>
              <span className={`text-lg font-bold ${stats.pendingComments > 0 ? 'text-warning' : 'text-on-surface-variant'}`}>{stats.pendingComments}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}