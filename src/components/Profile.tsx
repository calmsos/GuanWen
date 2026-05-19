import { useState, useEffect, useCallback, ReactNode } from 'react';
import { 
  User, LogOut, Moon, Sun, Monitor,
  Type, Palette, Info, Shield, Trash2, ChevronRight,
  Edit3, Link2, Lock, Heart, Bookmark, Brush, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme, ThemeMode, ColorScheme } from '../lib/ThemeContext';
import { supabase, getCurrentUser, signOut, UserProfile } from '../lib/supabase';

interface ProfileProps {
  onNavigate: (view: string) => void;
  userData?: UserProfile | null;
  onUserUpdate?: (user: UserProfile) => void;
}

const THEME_LABELS: Record<ThemeMode, string> = { light: '浅色', dark: '深色', system: '跟随系统' };
const THEME_ICONS: Record<ThemeMode, any> = { light: Sun, dark: Moon, system: Monitor };
const SCHEME_LABELS: Record<ColorScheme, string> = { default: '默认', warm: '暖色', cool: '冷色', ink: '松烟墨' };

export default function Profile({ onNavigate, userData, onUserUpdate }: ProfileProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showModal, setShowModal] = useState<{ type: 'about' | 'privacy' | 'clearCache' } | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [clearResult, setClearResult] = useState<'idle' | 'done'>('idle');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const { themeMode, colorScheme, setThemeMode, setColorScheme } = useTheme();

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    // If userData was passed from parent (App), use it directly
    if (userData) {
      setUser(userData);
      setIsLoggedIn(true);
      setLoading(false);
      return;
    }
    loadUserData();
  }, [userData]);

  const loadUserData = async () => {
    setLoading(true);
    const currentUser = await getCurrentUser();
    
    if (currentUser) {
      setIsLoggedIn(true);
      const profile: UserProfile = {
        id: currentUser.id,
        email: currentUser.email,
        nickname: null,
        avatar_url: null,
        bio: null,
        gender: null,
        birthday: null,
        privacy_gender: true,
        privacy_birthday: true,
        privacy_bio: true,
        created_at: new Date().toISOString()
      };
      setUser(profile);
      if (onUserUpdate) onUserUpdate(profile);
    } else {
      setIsLoggedIn(false);
    }
    
    setLoading(false);
  };

  const handlePasswordChange = async () => {
    try {
      setModalLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(user?.email || '', {
        redirectTo: window.location.origin,
      });
      setModalLoading(false);
      if (error) {
        showToast('发送重置密码邮件失败: ' + error.message, 'error');
      } else {
        showToast('重置密码链接已发送到您的邮箱', 'success');
      }
    } catch {
      setModalLoading(false);
      showToast('操作失败，请重试', 'error');
    }
  };

  const handleClearCache = () => {
    let cleared = false;
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => { caches.delete(name); cleared = true; });
      });
    }
    document.querySelectorAll('img[src^="blob:"]').forEach(img => URL.revokeObjectURL((img as HTMLImageElement).src));
    setTimeout(() => {
      setClearResult('done');
      showToast('缓存已清理完毕', 'success');
      setTimeout(() => setShowModal(null), 800);
    }, 400);
  };

  const handleSignOut = async () => {
    await signOut();
    setIsLoggedIn(false);
    setUser(null);
    showToast('已退出登录', 'info');
  };

  const MenuSection = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="mb-6">
      <h3 className="text-xs font-bold text-primary/40 uppercase tracking-widest mb-3 px-4">{title}</h3>
      <div className="bg-surface-container-low rounded-xl overflow-hidden">{children}</div>
    </div>
  );

  const MenuItem = ({ 
    icon: Icon, label, value, onClick, danger = false, showArrow = true
  }: { 
    icon: any; label: string; value?: string; onClick?: () => void; danger?: boolean; showArrow?: boolean;
  }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-4 border-b border-outline-variant/10 last:border-0 transition-colors ${
        danger ? 'text-error hover:bg-error/5' : 'text-on-surface hover:bg-surface-variant/30'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${danger ? 'text-error' : 'text-primary'}`} />
        <span className="font-medium">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-on-surface-variant text-sm">{value}</span>}
        {showArrow && <ChevronRight className="w-4 h-4 text-primary/30" />}
      </div>
    </button>
  );

  if (loading) {
    return (
      <main className="pt-24 pb-32 px-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="animate-pulse text-primary">加载中...</div>
        </div>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="pt-24 pb-32 px-6 max-w-4xl mx-auto">
        <div className="text-center py-16">
          <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-headline text-primary mb-3">未登录</h2>
          <p className="text-on-surface-variant mb-8">登录后可查看个人中心和收藏</p>
          <button 
            onClick={() => onNavigate('login')}
            className="px-8 py-3 bg-primary text-on-primary rounded-lg font-medium"
          >
            立即登录
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-20 pb-32 max-w-4xl mx-auto transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6"
      >
        {/* 用户信息区域 */}
        <div className="py-8 flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary-container flex items-center justify-center overflow-hidden shadow-lg">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-headline text-primary">
              {user?.nickname || '用户'}
            </h2>
            <p className="text-on-surface-variant text-sm">{user?.email}</p>
            {user?.bio && <p className="text-on-surface-variant text-sm mt-1">{user.bio}</p>}
          </div>
          <button 
            onClick={() => onNavigate('editProfile')}
            className="p-3 bg-surface-container rounded-full hover:bg-surface-variant transition-colors"
          >
            <Edit3 className="w-5 h-5 text-primary" />
          </button>
        </div>

        {/* 个人资料 */}
        <MenuSection title="个人资料">
          <MenuItem icon={Edit3} label="编辑个人信息" onClick={() => onNavigate('editProfile')} />
          <MenuItem icon={Brush} label="我的创作" onClick={() => onNavigate('myCreations')} />
          <MenuItem icon={Heart} label="我的点赞" onClick={() => onNavigate('myLikes')} />
          <MenuItem icon={Bookmark} label="我的收藏" onClick={() => onNavigate('myCollections')} />
        </MenuSection>

        {/* 账号安全 */}
        <MenuSection title="账号安全">
          <MenuItem icon={Lock} label="修改密码" onClick={handlePasswordChange} />
          <MenuItem icon={Link2} label="绑定账号" value={user?.email ? '已绑定' : '未绑定'} onClick={() => showToast('当前账号已绑定邮箱: ' + user?.email, 'info')} />
          <MenuItem icon={LogOut} label="退出登录" onClick={handleSignOut} danger showArrow={false} />
        </MenuSection>

        {/* 界面显示 */}
        <MenuSection title="界面显示">
          {/* 深浅色模式 */}
          <div className="px-4 py-4 border-b border-outline-variant/10">
            <div className="flex items-center gap-3 mb-3">
              <Moon className="w-5 h-5 text-primary" />
              <span className="font-medium">深浅色模式</span>
              <span className="text-xs text-on-surface-variant ml-auto">{THEME_LABELS[themeMode]}</span>
            </div>
            <div className="flex gap-2 ml-8">
              {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => {
                const Icon = THEME_ICONS[mode];
                return (
                  <button
                    key={mode}
                    onClick={() => { setThemeMode(mode); showToast(`已切换至${THEME_LABELS[mode]}模式`, 'success'); }}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
                      themeMode === mode
                        ? 'bg-primary text-on-primary shadow-sm ring-1 ring-primary/30'
                        : 'bg-surface-variant text-on-surface-variant hover:bg-surface-variant'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {THEME_LABELS[mode]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 主题配色 */}
          <div className="px-4 py-4">
            <div className="flex items-center gap-3 mb-3">
              <Palette className="w-5 h-5 text-primary" />
              <span className="font-medium">主题配色</span>
              <span className="text-xs text-on-surface-variant ml-auto">{SCHEME_LABELS[colorScheme]}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 ml-8">
              {(Object.entries(SCHEME_LABELS) as [ColorScheme, string][]).map(([scheme, label]) => (
                <button
                  key={scheme}
                  onClick={() => { setColorScheme(scheme); showToast(`已切换至${label}主题`, 'success'); }}
                  className={`px-3 py-2 rounded-lg text-sm transition-all ${
                    colorScheme === scheme
                      ? 'bg-primary text-on-primary shadow-sm ring-1 ring-primary/30'
                      : 'bg-surface-variant text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full mx-auto mb-1 ${
                    scheme === 'default' ? 'bg-[#6C2F00]' :
                    scheme === 'warm' ? 'bg-[#A0421A]' :
                    scheme === 'cool' ? 'bg-[#1A5C8A]' :
                    'bg-[#3A3A36]'
                  }`} />
                  <span className="text-xs">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </MenuSection>

        {/* 其他设置 */}
        <MenuSection title="其他设置">
          <MenuItem icon={Info} label="关于我们" onClick={() => setShowModal({ type: 'about' })} />
          <MenuItem icon={Shield} label="隐私政策" onClick={() => setShowModal({ type: 'privacy' })} />
          <MenuItem icon={Trash2} label="清除缓存" onClick={() => { setShowModal({ type: 'clearCache' }); setClearResult('idle'); }} showArrow={false} />
        </MenuSection>

        {/* 版本信息 */}
        <div className="text-center py-8 text-on-surface-variant/40 text-sm">
          <p 
            onClick={() => {
              const t = sessionStorage.getItem('admin_clicks') || '0';
              sessionStorage.setItem('admin_clicks', String(Number(t) + 1));
              if (Number(t) + 1 >= 5) {
                sessionStorage.setItem('admin_clicks', '0');
                onNavigate('admin');
              }
              setTimeout(() => sessionStorage.setItem('admin_clicks', '0'), 5000);
            }}
            className="cursor-default"
          >观纹 v0.0.1</p>
          <p className="mt-1">传统纹样数字 Gallery</p>
        </div>
      </motion.div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-3 bg-surface/95 backdrop-blur-sm rounded-xl shadow-lg border border-primary/10 flex items-center gap-2"
          >
            {toast.type === 'success' && <Check className="w-4 h-4 text-green-500" />}
            <span className="text-sm text-on-surface">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => { setShowModal(null); setModalLoading(false); }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-surface rounded-2xl overflow-hidden"
            >
              {showModal.type === 'about' && (
                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-3xl text-primary">纹</span>
                    </div>
                    <h2 className="text-2xl font-headline text-on-surface mb-2">观纹</h2>
                    <p className="text-sm text-on-surface-variant">传统纹样数字 Gallery</p>
                  </div>
                  <div className="space-y-3 text-sm text-on-surface/80">
                    <p>「观纹」一款专注于中国传统纹样数字化展示与创作的平台。</p>
                    <p>致力于将中华五千年纹样文化以数字化形式呈现，让更多人了解、欣赏并创作传统纹样。</p>
                    <p>版本：v0.0.1</p>
                  </div>
                  <button onClick={() => setShowModal(null)} className="w-full mt-6 py-3 bg-primary text-on-primary rounded-xl font-medium">
                    我知道了
                  </button>
                </div>
              )}

              {showModal.type === 'privacy' && (
                <div className="p-6">
                  <h2 className="text-2xl font-headline text-on-surface mb-4">隐私政策</h2>
                  <div className="space-y-3 text-sm text-on-surface/80 max-h-80 overflow-y-auto">
                    <p>我们非常重视您的隐私保护。</p>
                    <p>1. 信息收集：我们仅收集注册时您提供的邮箱地址及作品数据。</p>
                    <p>2. 信息使用：您的作品数据仅用于平台内展示。</p>
                    <p>3. 数据安全：采用行业标准加密技术保护信息安全。</p>
                    <p>4. 数据删除：可随时申请删除账号和相关数据。</p>
                    <p>5. 联系我们：通过应用内反馈渠道联系我们。</p>
                    <p>最后更新日期：2024年</p>
                  </div>
                  <button onClick={() => setShowModal(null)} className="w-full mt-6 py-3 bg-primary text-on-primary rounded-xl font-medium">
                    我知道了
                  </button>
                </div>
              )}

              {showModal.type === 'clearCache' && (
                <div className="p-6">
                  <h2 className="text-lg font-headline text-on-surface mb-4 text-center">清除缓存</h2>
                  <p className="text-sm text-on-surface-variant text-center mb-6">将清除缓存的图片和临时数据。</p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowModal(null)} className="flex-1 py-3 bg-surface-container text-on-surface rounded-xl text-sm">
                      取消
                    </button>
                    <button
                      onClick={handleClearCache}
                      className="flex-1 py-3 bg-primary text-on-primary rounded-xl text-sm flex items-center justify-center gap-2"
                    >
                      {clearResult === 'done' ? <Check className="w-4 h-4" /> : null}
                      {clearResult === 'done' ? '已完成' : '立即清理'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}