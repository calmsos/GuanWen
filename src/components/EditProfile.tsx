import { useState, useRef, useCallback, ChangeEvent, useEffect } from 'react';
import { ArrowLeft, Camera, Save, Loader2, Check, User, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase, getCurrentUser, getUserProfile, updateUserProfile, UserProfile } from '../lib/supabase';

interface EditProfileProps {
  user: UserProfile;
  onBack: () => void;
  onSave: (updated: UserProfile) => void;
}

const GENDERS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'secret', label: '保密' },
];

const MAX_NICKNAME = 12;
const MIN_NICKNAME = 2;
const MAX_BIO = 200;

const SPECIAL_CHARS = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~。，、；：？【】《》！@#￥%……&*（）——+=\s]/;

export default function EditProfile({ user: initialUser, onBack, onSave }: EditProfileProps) {
  const [user, setUser] = useState(initialUser);
  const [nickname, setNickname] = useState(initialUser.nickname || '');
  const [bio, setBio] = useState(initialUser.bio || '');
  const [gender, setGender] = useState(initialUser.gender || 'secret');
  const [birthday, setBirthday] = useState(initialUser.birthday || '');
  const [avatarUrl, setAvatarUrl] = useState(initialUser.avatar_url || '');
  const [privacyGender, setPrivacyGender] = useState(initialUser.privacy_gender !== false);
  const [privacyBirthday, setPrivacyBirthday] = useState(initialUser.privacy_birthday !== false);
  const [privacyBio, setPrivacyBio] = useState(initialUser.privacy_bio !== false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user.id) {
      loadUserData();
    }
  }, []);

  const loadUserData = async () => {
    const currentUser = await getCurrentUser();
    if (currentUser) {
      const profile = await getUserProfile(currentUser.id);
      if (profile) {
        setUser(profile);
        setNickname(profile.nickname || '');
        setBio(profile.bio || '');
        setGender(profile.gender || 'secret');
        setBirthday(profile.birthday || '');
        setAvatarUrl(profile.avatar_url || '');
        setPrivacyGender(profile.privacy_gender !== false);
        setPrivacyBirthday(profile.privacy_birthday !== false);
        setPrivacyBio(profile.privacy_bio !== false);
      }
    }
  };

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const validateNickname = (name: string): string | null => {
    if (!name.trim()) return '用户名不能为空';
    if (name.length < MIN_NICKNAME) return `用户名至少${MIN_NICKNAME}个字符`;
    if (name.length > MAX_NICKNAME) return `用户名最多${MAX_NICKNAME}个字符`;
    if (SPECIAL_CHARS.test(name)) return '用户名不能包含特殊字符和空格';
    return null;
  };

  const handleAvatarSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('请选择图片文件', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('图片不能超过5MB', 'error');
      return;
    }

    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      setAvatarPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarFile) return avatarUrl || null;

    setUploading(true);
    try {
      const user = await getCurrentUser();
      if (!user) throw new Error('请先登录');

      const ext = avatarFile.name.split('.').pop() || 'png';
      const filePath = `avatars/${user.id}_${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        if (uploadError.message.includes('bucket')) {
          const { data: publicUrl } = supabase.storage.from('avatars').getPublicUrl(filePath);
          return publicUrl.publicUrl;
        }
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err: any) {
      console.error('头像上传失败:', err);
      return avatarUrl || null;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    const nicknameError = validateNickname(nickname);
    if (nicknameError) {
      setError(nicknameError);
      showToast(nicknameError, 'error');
      return;
    }

    setError(null);
    setSaving(true);

    try {
      const uploadedAvatarUrl = await uploadAvatar();

      const updates: any = {
        nickname: nickname.trim(),
        bio: bio || null,
        gender,
        birthday: birthday || null,
        avatar_url: uploadedAvatarUrl || avatarUrl || null,
        privacy_gender: privacyGender,
        privacy_birthday: privacyBirthday,
        privacy_bio: privacyBio,
      };

      const currentUser = await getCurrentUser();
      if (!currentUser) throw new Error('请先登录');

      const { error: saveError } = await supabase
        .from('user_profiles')
        .upsert({
          id: currentUser.id,
          email: user.email,
          ...updates,
          updated_at: new Date().toISOString(),
        });

      if (saveError) throw saveError;

      const updatedProfile: UserProfile = {
        ...user,
        ...updates,
        avatar_url: uploadedAvatarUrl || avatarUrl || null,
      };

      onSave(updatedProfile);
      showToast('个人信息已更新', 'success');
      setTimeout(() => onBack(), 500);
    } catch (err: any) {
      setError('保存失败: ' + (err.message || '请重试'));
      showToast('保存失败，请重试', 'error');
    } finally {
      setSaving(false);
    }
  };

  const displayAvatar = avatarPreview || avatarUrl;

  return (
    <main className="fixed inset-0 mt-14 bg-background flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-outline-variant/10 bg-surface/80">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 rounded-lg hover:bg-primary/10">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-headline text-on-surface">编辑个人信息</h1>
        </div>
        <button
          onClick={handleSave}
          disabled={saving || uploading}
          className="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm flex items-center gap-1.5 hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? '保存中...' : '保存'}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6 pb-20">
          {/* 头像模块 */}
          <section>
            <h3 className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4 px-1">头像</h3>
            <div className="flex items-center gap-6 bg-surface-container-low rounded-xl p-5">
              <div className="relative flex-shrink-0">
                <div className="w-20 h-20 rounded-full bg-primary-container flex items-center justify-center overflow-hidden ring-2 ring-primary/20">
                  {displayAvatar ? (
                    <img src={displayAvatar} alt="头像" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-primary" />
                  )}
                </div>
                {uploading && (
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm text-on-surface font-medium mb-1">更换头像</p>
                <p className="text-xs text-on-surface-variant mb-3">支持 JPG/PNG，不超过 5MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs"
                  >
                    <Camera className="w-3.5 h-3.5 inline mr-1" />
                    选择图片
                  </button>
                  {avatarPreview && (
                    <button
                      onClick={() => { setAvatarPreview(null); setAvatarFile(null); }}
                      className="px-4 py-2 bg-surface-variant text-on-surface rounded-lg text-xs"
                    >
                      取消
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 基本信息模块 */}
          <section>
            <h3 className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4 px-1">基本信息</h3>
            <div className="bg-surface-container-low rounded-xl overflow-hidden">
              {/* 用户名 */}
              <div className="px-4 py-4 border-b border-outline-variant/10">
                <label className="block text-xs text-on-surface-variant mb-1.5">
                  用户名 <span className="text-error">*</span>
                  <span className="float-right">{nickname.length}/{MAX_NICKNAME}</span>
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => { setNickname(e.target.value); setError(null); }}
                  placeholder="2-12个字符，不含特殊符号"
                  maxLength={MAX_NICKNAME}
                  className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant/40 outline-none text-base"
                />
                {error && <p className="text-error text-xs mt-1">{error}</p>}
              </div>

              {/* 个人简介 */}
              <div className="px-4 py-4 border-b border-outline-variant/10">
                <label className="block text-xs text-on-surface-variant mb-1.5">
                  个人简介
                  <span className="float-right">{bio.length}/{MAX_BIO}</span>
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="介绍一下自己吧..."
                  maxLength={MAX_BIO}
                  rows={3}
                  className="w-full bg-transparent text-on-surface placeholder:text-on-surface-variant/40 outline-none resize-none text-sm"
                />
              </div>

              {/* 性别 */}
              <div className="px-4 py-4 border-b border-outline-variant/10">
                <label className="block text-xs text-on-surface-variant mb-2">性别</label>
                <div className="flex gap-3">
                  {GENDERS.map(g => (
                    <button
                      key={g.value}
                      onClick={() => setGender(g.value)}
                      className={`px-4 py-2 rounded-lg text-sm transition-all ${
                        gender === g.value
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-variant text-on-surface-variant hover:bg-surface-variant'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 生日 */}
              <div className="px-4 py-4">
                <label className="block text-xs text-on-surface-variant mb-1.5">生日</label>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="w-full bg-surface-variant text-on-surface px-3 py-2 rounded-lg text-sm"
                />
              </div>
            </div>
          </section>

          {/* 隐私控制模块 */}
          <section>
            <h3 className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4 px-1">隐私控制</h3>
            <div className="bg-surface-container-low rounded-xl overflow-hidden">
              {[
                { label: '公开性别', checked: privacyGender, onChange: setPrivacyGender },
                { label: '公开生日', checked: privacyBirthday, onChange: setPrivacyBirthday },
                { label: '公开简介', checked: privacyBio, onChange: setPrivacyBio },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between px-4 py-4 ${idx < 2 ? 'border-b border-outline-variant/10' : ''}`}
                >
                  <span className="text-sm text-on-surface">{item.label}</span>
                  <button
                    onClick={() => item.onChange(!item.checked)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${
                      item.checked ? 'bg-primary' : 'bg-surface-variant'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow transition-transform ${
                      item.checked ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 邮箱（只读） */}
          <section>
            <h3 className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest mb-4 px-1">账号</h3>
            <div className="bg-surface-container-low rounded-xl p-4">
              <label className="block text-xs text-on-surface-variant mb-1.5">邮箱</label>
              <p className="text-on-surface opacity-60 text-sm">{user.email}</p>
            </div>
          </section>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-3 bg-surface/95 backdrop-blur-sm rounded-xl shadow-lg border border-primary/10 flex items-center gap-2"
        >
          {toast.type === 'success' && <Check className="w-4 h-4 text-green-500" />}
          <span className="text-sm text-on-surface">{toast.message}</span>
        </motion.div>
      )}
    </main>
  );
}