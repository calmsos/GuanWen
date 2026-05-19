import { useState, useEffect } from 'react';
import { Search, Trash2, CheckCircle, XCircle, Loader2, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { getComments, approveComment, rejectComment, deleteComment, batchDeleteComments, batchApproveComments, AdminComment } from '../../lib/admin';

interface AdminCommentsProps {
  refreshTrigger: number;
}

export default function AdminComments({ refreshTrigger }: AdminCommentsProps) {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<{ type: 'delete' | 'approve' | 'reject'; id?: string; title: string } | null>(null);
  const limit = 15;

  useEffect(() => { load(); }, [page, status, refreshTrigger]);

  const load = async () => {
    setLoading(true);
    const { data, count } = await getComments({ status, search, page, limit });
    setComments(data);
    setTotal(count);
    setLoading(false);
  };

  const handleAction = async () => {
    if (!confirm) return;
    setConfirm(null);
    
    if (confirm.type === 'approve') {
      if (confirm.id) await approveComment(confirm.id);
      else await batchApproveComments(selected);
    } else if (confirm.type === 'delete') {
      if (confirm.id) await deleteComment(confirm.id);
      else await batchDeleteComments(selected);
    }
    
    setSelected([]);
    load();
  };

  const totalPages = Math.ceil(total / limit);
  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };
  const toggleAll = () => {
    if (selected.length === comments.length) setSelected([]);
    else setSelected(comments.map(c => c.id));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-headline text-on-surface">评论管理</h1>
        <span className="text-sm text-on-surface-variant">共 {total} 评论</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-on-surface-variant" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}
            placeholder="搜索评论内容/用户..." className="bg-transparent flex-1 text-sm text-on-surface outline-none" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface outline-none">
          <option value="all">全部状态</option>
          <option value="pending">待审核</option>
          <option value="approved">已通过</option>
          <option value="deleted">已删除</option>
        </select>
        {selected.length > 0 && (
          <div className="flex gap-2">
            <button onClick={() => setConfirm({ type: 'approve', title: `通过 ${selected.length} 条评论` })}
              className="px-3 py-2 bg-primary text-on-primary rounded-lg text-xs">通过审核</button>
            <button onClick={() => setConfirm({ type: 'delete', title: `删除 ${selected.length} 条评论` })}
              className="px-3 py-2 bg-error text-on-error rounded-lg text-xs">批量删除</button>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : comments.length === 0 ? (
          <div className="text-center py-12 text-on-surface-variant">暂无评论</div>
        ) : comments.map(comment => (
          <div key={comment.id} className="bg-surface-container-low rounded-xl p-4">
            <div className="flex items-start gap-3">
              <input type="checkbox" checked={selected.includes(comment.id)} onChange={() => toggleSelect(comment.id)} className="mt-1" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-medium text-on-surface">{comment.user_nickname}</span>
                  <span className="text-xs text-on-surface-variant">•</span>
                  <span className="text-xs text-on-surface-variant">{new Date(comment.created_at).toLocaleString()}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    comment.status === 'approved' ? 'bg-primary/10 text-primary' :
                    comment.status === 'pending' ? 'bg-warning/10 text-warning' : 'bg-surface-variant text-on-surface-variant'
                  }`}>
                    {comment.status === 'approved' ? '已通过' : comment.status === 'pending' ? '待审核' : '已删除'}
                  </span>
                </div>
                <p className="text-sm text-on-surface bg-surface-variant/50 rounded-lg p-3 mt-1">{comment.content}</p>
                <p className="text-xs text-on-surface-variant mt-2">作品：{comment.work_title}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                {comment.status === 'pending' && (
                  <>
                    <button onClick={() => setConfirm({ type: 'approve', id: comment.id, title: '通过评论审核' })}
                      className="p-1.5 rounded text-primary hover:bg-primary/10" title="通过"><CheckCircle className="w-4 h-4" /></button>
                    <button onClick={() => setConfirm({ type: 'reject', id: comment.id, title: '拒绝评论' })}
                      className="p-1.5 rounded text-warning hover:bg-warning/10" title="拒绝"><XCircle className="w-4 h-4" /></button>
                  </>
                )}
                <button onClick={() => setConfirm({ type: 'delete', id: comment.id, title: '删除评论' })}
                  className="p-1.5 rounded text-error hover:bg-error/10" title="删除"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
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
            <p className="text-sm text-on-surface-variant text-center mb-6">此操作不可恢复，确定继续？</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirm(null)} className="flex-1 py-2.5 bg-surface-container text-on-surface rounded-lg text-sm">取消</button>
              <button onClick={handleAction}
                className={`flex-1 py-2.5 rounded-lg text-sm text-white ${confirm.type === 'delete' ? 'bg-error' : 'bg-primary'}`}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}