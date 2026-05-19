import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Image, Eye, ThumbsUp, Loader2, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { getWorks, updateWorkStatus, batchUpdateWorkStatus, AdminWork } from '../../lib/admin';

interface AdminWorksProps {
  refreshTrigger: number;
}

const CATEGORIES = ['all', '原创纹样', '纹样教程', '传统科普'];

export default function AdminWorks({ refreshTrigger }: AdminWorksProps) {
  const [works, setWorks] = useState<AdminWork[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('pending');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<AdminWork | null>(null);
  const [rejectInput, setRejectInput] = useState('');
  const [confirm, setConfirm] = useState<{ action: string; workId: string; title: string; detail: string } | null>(null);
  const limit = 15;

  useEffect(() => { load(); }, [page, status, category, refreshTrigger]);

  const load = async () => {
    setLoading(true);
    const { data, count } = await getWorks({ status, category, search, page, limit });
    setWorks(data);
    setTotal(count);
    setLoading(false);
  };

  const handleAction = async (action: string, workId: string) => {
    setConfirm(null);
    await updateWorkStatus(workId, action, rejectInput);
    setRejectInput('');
    load();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-headline text-on-surface">作品管理</h1>
        <span className="text-sm text-on-surface-variant">共 {total} 作品</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-surface-container-low rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-on-surface-variant" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}
            placeholder="搜索作品..." className="bg-transparent flex-1 text-sm text-on-surface outline-none" />
        </div>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface outline-none">
          <option value="all">全部状态</option>
          <option value="pending">待审核</option>
          <option value="approved">已通过</option>
          <option value="rejected">已拒绝</option>
          <option value="offline">已下架</option>
        </select>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface outline-none">
          {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? '全部分类' : c}</option>)}
        </select>
      </div>

      <div className="bg-surface-container-low rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant/10">
              <th className="p-3 text-left text-on-surface-variant font-medium">作品</th>
              <th className="p-3 text-left text-on-surface-variant font-medium hidden md:table-cell">作者</th>
              <th className="p-3 text-left text-on-surface-variant font-medium hidden md:table-cell">分类</th>
              <th className="p-3 text-center text-on-surface-variant font-medium hidden md:table-cell"><Eye className="w-3 h-3 inline" /></th>
              <th className="p-3 text-center text-on-surface-variant font-medium hidden md:table-cell"><ThumbsUp className="w-3 h-3 inline" /></th>
              <th className="p-3 text-left text-on-surface-variant font-medium">状态</th>
              <th className="p-3 text-right text-on-surface-variant font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
            ) : works.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-on-surface-variant">暂无作品</td></tr>
            ) : works.map(work => (
              <tr key={work.id} className="border-b border-outline-variant/5 hover:bg-surface-variant/30">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-dim flex-shrink-0">
                      <img src={work.image_url} alt={work.title} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-on-surface font-medium truncate max-w-[150px]">{work.title}</span>
                  </div>
                </td>
                <td className="p-3 text-on-surface-variant hidden md:table-cell">{work.user_nickname}</td>
                <td className="p-3 text-on-surface-variant hidden md:table-cell">{work.category}</td>
                <td className="p-3 text-center text-on-surface-variant hidden md:table-cell">{work.views}</td>
                <td className="p-3 text-center text-on-surface-variant hidden md:table-cell">{work.likes}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    work.status === 'approved' ? 'bg-primary/10 text-primary' :
                    work.status === 'pending' ? 'bg-warning/10 text-warning' :
                    work.status === 'rejected' ? 'bg-error/10 text-error' :
                    'bg-surface-variant text-on-surface-variant'
                  }`}>
                    {work.status === 'approved' ? '已通过' : work.status === 'pending' ? '待审核' : work.status === 'rejected' ? '已拒绝' : '已下架'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => setPreview(work)} className="p-1.5 rounded text-on-surface-variant hover:bg-surface-variant"><ExternalLink className="w-4 h-4" /></button>
                    {work.status === 'pending' && (
                      <>
                        <button onClick={() => setConfirm({ action: 'approved', workId: work.id, title: '通过审核', detail: `通过作品「${work.title}」的审核？` })}
                          className="p-1.5 rounded text-primary hover:bg-primary/10"><CheckCircle className="w-4 h-4" /></button>
                        <button onClick={() => { setConfirm({ action: 'rejected', workId: work.id, title: '拒绝作品', detail: '确定拒绝该作品？' }); setRejectInput(''); }}
                          className="p-1.5 rounded text-error hover:bg-error/10"><XCircle className="w-4 h-4" /></button>
                      </>
                    )}
                    {work.status === 'approved' && (
                      <button onClick={() => setConfirm({ action: 'offline', workId: work.id, title: '下架作品', detail: `确定下架「${work.title}」？` })}
                        className="p-1.5 rounded text-error hover:bg-error/10"><XCircle className="w-4 h-4" /></button>
                    )}
                    {work.status === 'offline' && (
                      <button onClick={() => setConfirm({ action: 'approved', workId: work.id, title: '恢复上架', detail: `恢复「${work.title}」？` })}
                        className="p-1.5 rounded text-primary hover:bg-primary/10"><CheckCircle className="w-4 h-4" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setPreview(null)}>
          <div className="w-full max-w-2xl bg-surface rounded-2xl overflow-hidden max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="relative">
              <img src={preview.image_url} alt={preview.title} className="w-full max-h-72 object-contain bg-surface-dim" />
              <button onClick={() => setPreview(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center">✕</button>
            </div>
            <div className="p-4">
              <h3 className="text-lg font-headline text-on-surface mb-2">{preview.title}</h3>
              <div className="flex items-center gap-3 text-sm text-on-surface-variant mb-3">
                <span>{preview.user_nickname}</span><span>•</span><span>{preview.category}</span><span>•</span><span>{new Date(preview.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-on-surface/80 mb-4">{preview.description}</p>
              <div className="flex gap-3 text-sm text-on-surface-variant">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {preview.views}</span>
                <span className="flex items-center gap-1"><ThumbsUp className="w-4 h-4" /> {preview.likes}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg bg-surface-container-low text-on-surface-variant disabled:opacity-30">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-on-surface-variant">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg bg-surface-container-low text-on-surface-variant disabled:opacity-30">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Confirm Modal */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setConfirm(null)}>
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-headline text-on-surface text-center mb-2">{confirm.title}</h3>
            <p className="text-sm text-on-surface-variant text-center mb-4">{confirm.detail}</p>
            {confirm.action === 'rejected' && (
              <textarea value={rejectInput} onChange={e => setRejectInput(e.target.value)} placeholder="填写拒绝原因..." rows={3}
                className="w-full px-3 py-2 bg-surface-container rounded-lg text-sm text-on-surface mb-4 resize-none" />
            )}
            <div className="flex gap-3">
              <button onClick={() => setConfirm(null)} className="flex-1 py-2.5 bg-surface-container text-on-surface rounded-lg text-sm">取消</button>
              <button onClick={() => handleAction(confirm.action, confirm.workId)}
                className={`flex-1 py-2.5 rounded-lg text-sm text-white ${confirm.action.includes('rejected') || confirm.action === 'offline' ? 'bg-error' : 'bg-primary'}`}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}