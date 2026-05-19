import { useState, useEffect, useCallback } from 'react';
import { Search, CheckCircle, XCircle, User, Ban, RefreshCw, Loader2, ChevronLeft, ChevronRight, Eye, Image, MessageSquare } from 'lucide-react';
import { getUsers, updateUserStatus, batchUpdateUserStatus, getUserWorks, getUserComments, AdminUser } from '../../lib/admin';

interface AdminUsersProps {
  refreshTrigger: number;
}

export default function AdminUsers({ refreshTrigger }: AdminUsersProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<{ action: string; userId?: string; title: string; detail: string } | null>(null);
  const [detailUser, setDetailUser] = useState<AdminUser & { works?: any[]; comments?: any[] } | null>(null);
  const [detailTab, setDetailTab] = useState<'info' | 'works' | 'comments'>('info');
  const [detailLoading, setDetailLoading] = useState(false);
  const limit = 15;

  useEffect(() => { load(); }, [page, status, refreshTrigger]);

  const load = async () => {
    setLoading(true);
    const { data, count } = await getUsers({ status, search, page, limit });
    setUsers(data);
    setTotal(count);
    setLoading(false);
  };

  const handleSearch = () => { setPage(1); load(); };

  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    if (selected.length === users.length) setSelected([]);
    else setSelected(users.map(u => u.id));
  };

  const handleAction = async (action: string, userId?: string) => {
    setConfirm(null);
    if (userId) await updateUserStatus(userId, action);
    else await batchUpdateUserStatus(selected, action);
    setSelected([]);
    load();
  };

  const handleViewDetail = async (user: AdminUser) => {
    setDetailUser(user);
    setDetailTab('info');
    setDetailLoading(true);
    const [works, comments] = await Promise.all([getUserWorks(user.id), getUserComments(user.id)]);
    setDetailUser({ ...user, works, comments });
    setDetailLoading(false);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-headline text-on-surface">用户管理</h1>
        <span className="text-sm text-on-surface-variant">共 {total} 用户</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-on-surface-variant" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="搜索用户名/邮箱..." className="bg-transparent flex-1 text-sm text-on-surface outline-none" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface outline-none">
          <option value="all">全部状态</option>
          <option value="active">正常</option>
          <option value="pending">待审核</option>
          <option value="rejected">已拒绝</option>
          <option value="banned">封禁</option>
        </select>
        {selected.length > 0 && (
          <div className="flex gap-2">
            <button onClick={() => setConfirm({ action: 'active', title: '批量通过审核', detail: `确定通过 ${selected.length} 个用户的审核？` })}
              className="px-3 py-2 bg-primary text-on-primary rounded-lg text-xs">通过审核</button>
            <button onClick={() => setConfirm({ action: 'banned', title: '批量封禁', detail: `确定封禁 ${selected.length} 个用户？` })}
              className="px-3 py-2 bg-error text-on-error rounded-lg text-xs">封禁</button>
          </div>
        )}
      </div>

      <div className="bg-surface-container-low rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant/10">
              <th className="p-3 text-left w-10"><input type="checkbox" checked={selected.length === users.length && users.length > 0} onChange={toggleAll} /></th>
              <th className="p-3 text-left text-on-surface-variant font-medium">用户</th>
              <th className="p-3 text-left text-on-surface-variant font-medium hidden md:table-cell">邮箱</th>
              <th className="p-3 text-left text-on-surface-variant font-medium hidden md:table-cell">注册时间</th>
              <th className="p-3 text-left text-on-surface-variant font-medium">状态</th>
              <th className="p-3 text-right text-on-surface-variant font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-on-surface-variant">暂无用户</td></tr>
            ) : users.map(user => (
              <tr key={user.id} className="border-b border-outline-variant/5 hover:bg-surface-variant/30">
                <td className="p-3"><input type="checkbox" checked={selected.includes(user.id)} onChange={() => toggleSelect(user.id)} /></td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center overflow-hidden">
                      {user.avatar_url ? <img src={user.avatar_url} className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-primary" />}
                    </div>
                    <button onClick={() => handleViewDetail(user)} className="text-on-surface font-medium hover:text-primary truncate max-w-[120px]">
                      {user.nickname || '未命名'}
                    </button>
                  </div>
                </td>
                <td className="p-3 text-on-surface-variant text-xs hidden md:table-cell">{user.email}</td>
                <td className="p-3 text-on-surface-variant text-xs hidden md:table-cell">{new Date(user.created_at).toLocaleDateString()}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    user.status === 'active' ? 'bg-primary/10 text-primary' :
                    user.status === 'pending' ? 'bg-warning/10 text-warning' :
                    user.status === 'rejected' ? 'bg-error/10 text-error' :
                    'bg-surface-variant text-on-surface-variant'
                  }`}>
                    {user.status === 'active' ? '正常' : user.status === 'pending' ? '待审核' : user.status === 'rejected' ? '已拒绝' : '封禁'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => handleViewDetail(user)} className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant" title="查看详情">
                      <Eye className="w-4 h-4" />
                    </button>
                    {user.status === 'pending' && (
                      <>
                        <button onClick={() => setConfirm({ action: 'active', userId: user.id, title: '通过审核', detail: `确定通过 ${user.nickname || user.email} 的审核？` })}
                          className="p-1.5 rounded text-primary hover:bg-primary/10"><CheckCircle className="w-4 h-4" /></button>
                        <button onClick={() => setConfirm({ action: 'rejected', userId: user.id, title: '拒绝审核', detail: `确定拒绝 ${user.nickname || user.email} 的注册？` })}
                          className="p-1.5 rounded text-error hover:bg-error/10"><XCircle className="w-4 h-4" /></button>
                      </>
                    )}
                    {user.status === 'active' && (
                      <button onClick={() => setConfirm({ action: 'banned', userId: user.id, title: '封禁用户', detail: `确定封禁 ${user.nickname || user.email}？` })}
                        className="p-1.5 rounded text-error hover:bg-error/10"><Ban className="w-4 h-4" /></button>
                    )}
                    {user.status === 'banned' && (
                      <button onClick={() => setConfirm({ action: 'active', userId: user.id, title: '解封用户', detail: `确定解封 ${user.nickname || user.email}？` })}
                        className="p-1.5 rounded text-primary hover:bg-primary/10"><RefreshCw className="w-4 h-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg bg-surface-container-low text-on-surface-variant disabled:opacity-30">
            <ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm text-on-surface-variant">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg bg-surface-container-low text-on-surface-variant disabled:opacity-30">
            <ChevronRight className="w-4 h-4" /></button>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setConfirm(null)}>
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-headline text-on-surface text-center mb-2">{confirm.title}</h3>
            <p className="text-sm text-on-surface-variant text-center mb-6">{confirm.detail}</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirm(null)} className="flex-1 py-2.5 bg-surface-container text-on-surface rounded-lg text-sm">取消</button>
              <button onClick={() => handleAction(confirm.action, confirm.userId)}
                className={`flex-1 py-2.5 rounded-lg text-sm text-white ${confirm.action === 'banned' || confirm.action === 'rejected' ? 'bg-error' : 'bg-primary'}`}>确认</button>
            </div>
          </div>
        </div>
      )}

      {/* 用户详情弹窗 */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setDetailUser(null)}>
          <div className="w-full max-w-lg bg-surface rounded-2xl overflow-hidden max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 p-4 border-b border-outline-variant/10">
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center overflow-hidden">
                {detailUser.avatar_url ? <img src={detailUser.avatar_url} className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-primary" />}
              </div>
              <div className="flex-1">
                <h3 className="text-base font-headline text-on-surface">{detailUser.nickname || '未命名'}</h3>
                <p className="text-xs text-on-surface-variant">{detailUser.email}</p>
              </div>
              <button onClick={() => setDetailUser(null)} className="p-1.5 rounded hover:bg-surface-variant">✕</button>
            </div>
            <div className="flex border-b border-outline-variant/10">
              {(['info', 'works', 'comments'] as const).map(tab => (
                <button key={tab} onClick={() => setDetailTab(tab)}
                  className={`flex-1 py-2.5 text-xs font-medium ${detailTab === tab ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant'}`}>
                  {tab === 'info' ? '基本信息' : tab === 'works' ? `作品 (${(detailUser.works || []).length})` : `评论 (${(detailUser.comments || []).length})`}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {detailTab === 'info' && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-on-surface-variant">用户ID</span><span className="text-on-surface">{detailUser.id}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">邮箱</span><span className="text-on-surface">{detailUser.email}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">昵称</span><span className="text-on-surface">{detailUser.nickname || '未设置'}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">状态</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      detailUser.status === 'active' ? 'bg-primary/10 text-primary' :
                      detailUser.status === 'pending' ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'
                    }`}>
                      {detailUser.status === 'active' ? '正常' : detailUser.status === 'pending' ? '待审核' : '封禁'}
                    </span>
                  </div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">注册时间</span><span className="text-on-surface">{new Date(detailUser.created_at).toLocaleString()}</span></div>
                </div>
              )}
              {detailTab === 'works' && (
                <div className="space-y-2">
                  {detailLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> :
                  (detailUser.works || []).length === 0 ? <p className="text-center text-on-surface-variant text-sm py-8">暂无作品</p> :
                  (detailUser.works || []).map((w: any) => (
                    <div key={w.id} className="flex items-center gap-3 p-3 bg-surface-container rounded-lg">
                      <div className="w-10 h-10 rounded overflow-hidden bg-surface-dim flex-shrink-0">
                        <img src={w.image_url} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-on-surface truncate">{w.title}</p>
                        <span className={`text-xs ${w.status === 'approved' ? 'text-primary' : 'text-warning'}`}>{w.status === 'approved' ? '已通过' : w.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {detailTab === 'comments' && (
                <div className="space-y-2">
                  {detailLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> :
                  (detailUser.comments || []).length === 0 ? <p className="text-center text-on-surface-variant text-sm py-8">暂无评论</p> :
                  (detailUser.comments || []).map((c: any) => (
                    <div key={c.id} className="p-3 bg-surface-container rounded-lg">
                      <p className="text-sm text-on-surface">{c.content}</p>
                      <p className="text-xs text-on-surface-variant mt-1">作品: {c.work_title}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}