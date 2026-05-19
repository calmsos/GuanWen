import { useState } from 'react';
import { motion } from 'motion/react';
import { LogIn, Lock, Mail, Loader2, AlertTriangle } from 'lucide-react';
import { adminLogin } from '../../lib/admin';

interface AdminLoginProps {
  onLogin: () => void;
  onBack: () => void;
}

export default function AdminLogin({ onLogin, onBack }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email || !password) { setError('请输入邮箱和密码'); return; }
    setLoading(true);
    setError('');
    
    try {
      const { data, error: err } = await adminLogin(email, password);
      if (err) {
        setError(err.message === '无管理员权限' ? '该账号无管理员权限' : err.message);
        return;
      }
      onLogin();
    } catch (e: any) {
      setError('登录异常: ' + (e.message || '请重试'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-headline text-on-surface mb-2">观纹后台管理</h1>
          <p className="text-sm text-on-surface-variant">管理员登录</p>
        </div>

        <div className="bg-surface-container-low rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs text-on-surface-variant mb-1.5 block">管理员邮箱</label>
            <div className="flex items-center gap-2 bg-surface-variant rounded-lg px-3 py-2.5">
              <Mail className="w-4 h-4 text-on-surface-variant" />
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@guanwen.cn"
                className="bg-transparent flex-1 text-sm text-on-surface outline-none"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-on-surface-variant mb-1.5 block">密码</label>
            <div className="flex items-center gap-2 bg-surface-variant rounded-lg px-3 py-2.5">
              <Lock className="w-4 h-4 text-on-surface-variant" />
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-transparent flex-1 text-sm text-on-surface outline-none"
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-error/10 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-error mt-0.5 flex-shrink-0" />
              <span className="text-error text-xs">{error}</span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-3 bg-primary text-on-primary rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            {loading ? '验证中...' : '登录后台'}
          </button>

          <button onClick={onBack} className="w-full text-sm text-on-surface-variant text-center hover:text-primary">
            返回用户端
          </button>
        </div>
      </motion.div>
    </div>
  );
}