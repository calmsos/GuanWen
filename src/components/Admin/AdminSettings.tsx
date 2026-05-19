import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Loader2, Download, Key, X } from 'lucide-react';
import { getCategories, saveCategory, deleteCategory, getTags, saveTag, deleteTag, getAuditLogs, AuditLog } from '../../lib/admin';
import { supabase } from '../../lib/supabase';

export default function AdminSettings() {
  const [tab, setTab] = useState<'categories' | 'tags' | 'logs' | 'security'>('categories');
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logPage, setLogPage] = useState(1);
  const [logFilter, setLogFilter] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newTagName, setNewTagName] = useState('');
  const [loading, setLoading] = useState(true);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => { loadTab(); }, [tab]);

  const loadTab = async () => {
    setLoading(true);
    if (tab === 'categories') { const d = await getCategories(); setCategories(d); }
    if (tab === 'tags') { const d = await getTags(); setTags(d); }
    setLoading(false);
  };

  const loadLogs = async (p: number) => {
    setLogPage(p);
    const { data } = await getAuditLogs(p);
    setLogs(data);
  };

  useEffect(() => {
    if (tab === 'logs') loadLogs(1);
  }, [tab]);

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    await saveCategory({ name: newCatName.trim(), icon: 'Folder', sort_order: categories.length });
    setNewCatName('');
    loadTab();
  };

  const handleDeleteCategory = async (id: string) => { await deleteCategory(id); loadTab(); };
  const handleAddTag = async () => {
    if (!newTagName.trim()) return;
    await saveTag({ name: newTagName.trim(), usage_count: 0 });
    setNewTagName('');
    loadTab();
  };
  const handleDeleteTag = async (id: string) => { await deleteTag(id); loadTab(); };

  const handleChangePassword = async () => {
    if (!oldPwd || !newPwd) { setPwdMsg('请填写旧密码和新密码'); return; }
    if (newPwd.length < 6) { setPwdMsg('新密码至少6位'); return; }
    setPwdLoading(true);
    setPwdMsg('');
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setPwdLoading(false);
    if (error) { setPwdMsg('修改失败: ' + error.message); return; }
    setPwdMsg('密码修改成功！');
    setOldPwd('');
    setNewPwd('');
  };

  const handleExportLogs = () => {
    setExporting(true);
    const csv = [['时间', '操作人', '操作', '目标', '详情'].join(','), ...logs.map(l => [new Date(l.created_at).toLocaleString(), l.admin_email, l.action, l.target_type, `"${l.detail}"`].join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `审计日志_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setExporting(false);
  };

  return (
    <div>
      <h1 className="text-xl font-headline text-on-surface mb-6">系统设置</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {(['categories', 'tags', 'logs', 'security'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm transition-colors ${tab === t ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant'}`}>
            {t === 'categories' ? '分类管理' : t === 'tags' ? '标签管理' : t === 'logs' ? '安全日志' : '安全设置'}
          </button>
        ))}
      </div>

      {tab === 'categories' && (
        <div className="bg-surface-container-low rounded-xl p-4">
          <div className="flex gap-2 mb-4">
            <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="新分类名称"
              className="flex-1 px-3 py-2 bg-surface-container rounded-lg text-sm text-on-surface outline-none" onKeyDown={e => e.key === 'Enter' && handleAddCategory()} />
            <button onClick={handleAddCategory} className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm flex items-center gap-1"><Plus className="w-4 h-4" />添加</button>
          </div>
          <div className="space-y-2">{categories.map(cat => (
            <div key={cat.id} className="flex items-center justify-between p-3 bg-surface-container rounded-lg">
              <span className="text-sm text-on-surface">{cat.name}</span>
              <button onClick={() => handleDeleteCategory(cat.id)} className="p-1.5 rounded text-error hover:bg-error/10"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}</div>
        </div>
      )}

      {tab === 'tags' && (
        <div className="bg-surface-container-low rounded-xl p-4">
          <div className="flex gap-2 mb-4">
            <input type="text" value={newTagName} onChange={e => setNewTagName(e.target.value)} placeholder="新标签"
              className="flex-1 px-3 py-2 bg-surface-container rounded-lg text-sm text-on-surface outline-none" onKeyDown={e => e.key === 'Enter' && handleAddTag()} />
            <button onClick={handleAddTag} className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm flex items-center gap-1"><Plus className="w-4 h-4" />添加</button>
          </div>
          <div className="flex flex-wrap gap-2">{tags.map(tag => (
            <div key={tag.id} className="flex items-center gap-2 px-3 py-1.5 bg-surface-container rounded-full">
              <span className="text-sm text-on-surface">{tag.name}</span>
              <span className="text-xs text-on-surface-variant">({tag.usage_count})</span>
              <button onClick={() => handleDeleteTag(tag.id)} className="text-error/60 hover:text-error"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}</div>
        </div>
      )}

      {tab === 'logs' && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <input type="text" value={logFilter} onChange={e => setLogFilter(e.target.value)} placeholder="筛选操作人..."
              className="flex-1 px-3 py-2 bg-surface-container-low rounded-lg text-sm text-on-surface outline-none" />
            <button onClick={handleExportLogs} disabled={exporting || logs.length === 0}
              className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm flex items-center gap-1"><Download className="w-4 h-4" />导出CSV</button>
          </div>
          <div className="bg-surface-container-low rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-outline-variant/10">
                <th className="p-3 text-left text-on-surface-variant font-medium">时间</th>
                <th className="p-3 text-left text-on-surface-variant font-medium">操作人</th>
                <th className="p-3 text-left text-on-surface-variant font-medium">操作</th>
                <th className="p-3 text-left text-on-surface-variant font-medium hidden md:table-cell">详情</th>
              </tr></thead>
              <tbody>{loading ? (
                <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-on-surface-variant">暂无日志</td></tr>
              ) : logs.filter(l => !logFilter || l.admin_email.includes(logFilter)).map(log => (
                <tr key={log.id} className="border-b border-outline-variant/5">
                  <td className="p-3 text-on-surface-variant text-xs">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="p-3 text-on-surface text-xs">{log.admin_email}</td>
                  <td className="p-3"><span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">{log.action}</span></td>
                  <td className="p-3 text-on-surface-variant text-xs hidden md:table-cell">{log.detail}</td>
                </tr>
              ))}</tbody>
            </table>
            <div className="flex justify-center gap-2 p-4">
              <button onClick={() => loadLogs(Math.max(1, logPage - 1))} disabled={logPage === 1}
                className="p-2 rounded-lg bg-surface-container text-on-surface-variant disabled:opacity-30">上一页</button>
              <span className="text-sm text-on-surface-variant self-center">{logPage}</span>
              <button onClick={() => loadLogs(logPage + 1)} disabled={logs.length < 50}
                className="p-2 rounded-lg bg-surface-container text-on-surface-variant disabled:opacity-30">下一页</button>
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="space-y-6">
          <div className="bg-surface-container-low rounded-xl p-6">
            <h3 className="text-base font-headline text-on-surface mb-4 flex items-center gap-2"><Key className="w-5 h-5 text-primary" />修改管理员密码</h3>
            <div className="space-y-3 max-w-sm">
              <input type="password" value={oldPwd} onChange={e => setOldPwd(e.target.value)} placeholder="当前密码"
                className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-on-surface outline-none" />
              <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} placeholder="新密码（至少6位）"
                className="w-full px-3 py-2.5 bg-surface-container rounded-lg text-sm text-on-surface outline-none" />
              <button onClick={handleChangePassword} disabled={pwdLoading}
                className="px-6 py-2.5 bg-primary text-on-primary rounded-lg text-sm flex items-center gap-2 disabled:opacity-50">
                {pwdLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                修改密码
              </button>
              {pwdMsg && <p className={`text-sm ${pwdMsg.includes('成功') ? 'text-primary' : 'text-error'}`}>{pwdMsg}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}