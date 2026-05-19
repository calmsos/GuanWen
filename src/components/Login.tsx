import { useState } from 'react';
import { ArrowLeft, Mail, Lock, User } from 'lucide-react';
import { motion } from 'motion/react';
import { signUp, signIn, getCurrentUser } from '../lib/supabase';

interface LoginProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

export default function Login({ onBack, onLoginSuccess }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('请填写邮箱和密码');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    if (isLogin) {
      const { error } = await signIn(email, password);
      if (error) {
        setError(error.message);
      } else {
        onLoginSuccess();
      }
    } else {
      const { error } = await signUp(email, password);
      if (error) {
        setError(error.message);
      } else {
        setSuccess('注册成功！请查收验证邮件');
      }
    }

    setLoading(false);
  };

  return (
    <main className="pt-20 pb-32 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6"
      >
        {/* 头部 */}
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-primary mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        {/* 标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-headline text-primary mb-2">
            {isLogin ? '登录' : '注册'}
          </h1>
          <p className="text-on-surface-variant">
            {isLogin ? '欢迎回来' : '创建账号'}
          </p>
        </div>

        {/* 表单 */}
        <div className="space-y-4">
          {!isLogin && (
            <div className="bg-surface-container-low rounded-xl px-4 py-3 flex items-center gap-3">
              <User className="w-5 h-5 text-primary" />
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="用户名（可选）"
                className="flex-1 bg-transparent text-on-surface placeholder:text-on-surface-variant/40 outline-none"
              />
            </div>
          )}

          <div className="bg-surface-container-low rounded-xl px-4 py-3 flex items-center gap-3">
            <Mail className="w-5 h-5 text-primary" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="邮箱"
              className="flex-1 bg-transparent text-on-surface placeholder:text-on-surface-variant/40 outline-none"
            />
          </div>

          <div className="bg-surface-container-low rounded-xl px-4 py-3 flex items-center gap-3">
            <Lock className="w-5 h-5 text-primary" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className="flex-1 bg-transparent text-on-surface placeholder:text-on-surface-variant/40 outline-none"
            />
          </div>
        </div>

        {/* 错误/成功提示 */}
        {error && (
          <p className="mt-4 text-center text-error text-sm">{error}</p>
        )}
        {success && (
          <p className="mt-4 text-center text-secondary text-sm">{success}</p>
        )}

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 py-4 bg-primary text-on-primary rounded-xl font-medium"
        >
          {loading ? '处理中...' : isLogin ? '登录' : '注册'}
        </button>

        {/* 切换登录/注册 */}
        <p className="mt-6 text-center text-on-surface-variant">
          {isLogin ? '没有账号？' : '已有账号？'}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccess('');
            }}
            className="text-primary ml-1 font-medium"
          >
            {isLogin ? '立即注册' : '立即登录'}
          </button>
        </p>
      </motion.div>
    </main>
  );
}